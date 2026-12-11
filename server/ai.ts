import { GoogleGenAI } from '@google/genai';
import type { AskAiResponse, AskSource } from '../shared/types.ts';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new AskAiError(
      'AI answering is not configured yet. Check GEMINI_API_KEY in Settings > Secrets.',
      503
    );
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export class AskAiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export interface LibrarySnippet {
  title: string;
  short: string;
  answer: string;
}

export interface AskAiTurn {
  question: string;
  answer: string;
}

function extractSources(response: {
  candidates?: Array<{
    groundingMetadata?: {
      groundingChunks?: Array<{
        web?: { uri?: string; title?: string };
      }>;
    };
  }>;
}): AskSource[] {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const sources: AskSource[] = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri) continue;
    if (!uri.startsWith('https://') && !uri.startsWith('http://')) continue;
    if (seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      title: (chunk.web?.title || uri).trim(),
      uri,
    });
    if (sources.length >= 6) break;
  }
  return sources;
}

function buildSystemInstruction(librarySnippets: LibrarySnippet[]): string {
  const base = [
    'You are the answer engine for john browser ("ask it anything!").',
    'Give clear, accurate, direct, and helpful answers to any question the user asks across science, math, logic, programming, history, everyday life, current events, or creative prompts.',
    'Keep answers concise and easy to scan (usually 1 to 4 short paragraphs or bullet points, unless the user explicitly asks for something longer).',
    'For mathematical, physics, or chemical equations, wrap inline math in $...$ and standalone equations in $$...$$ using standard LaTeX (and \\ce{...} for chemical formulas when helpful).',
    'When coding is asked, use fenced code blocks with the language tag.',
    'Do not fabricate sources or statistics; rely on verified knowledge and Google Search grounding when current or factual lookup is needed.',
  ];

  if (librarySnippets.length > 0) {
    base.push(
      'Relevant notes from the john browser local library (use these if the user is asking about john browser specific concepts such as base six, exi numbers, sjenaru, aperial/argam, jewtons, or johnules; otherwise answer normally from general knowledge and search):'
    );
    for (const s of librarySnippets.slice(0, 3)) {
      base.push(`- ${s.title}: ${s.answer || s.short}`);
    }
  }

  return base.join('\n');
}

function mapGeminiError(err: unknown): AskAiError {
  const rawMessage = err instanceof Error ? err.message : String(err || 'AI request failed');
  const statusMatch = rawMessage.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  const code = statusMatch ? Number(statusMatch[1]) : 500;

  if (/API_KEY_INVALID|PERMISSION_DENIED|API key not valid/i.test(rawMessage) || code === 401 || code === 403) {
    return new AskAiError(
      'Gemini API key could not be verified. Please check GEMINI_API_KEY in the Settings > Secrets panel.',
      403
    );
  }
  if (/RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMessage) || code === 429) {
    return new AskAiError(
      'AI request quota or rate limit was reached. Please wait a moment and try again.',
      429
    );
  }
  return new AskAiError('Could not complete the AI answer right now. Please try again.', 502);
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string,
  useSearch: boolean
) {
  const config: Record<string, unknown> = {
    systemInstruction,
  };
  if (useSearch) {
    config.tools = [{ googleSearch: {} }];
  }

  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config,
      });
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (/API_KEY_INVALID|PERMISSION_DENIED|401|403|429|RESOURCE_EXHAUSTED/i.test(msg)) {
        throw err;
      }
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 450));
      }
    }
  }
  throw lastErr;
}

export async function askGeminiAnything({
  question,
  librarySnippets = [],
  history = [],
}: {
  question: string;
  librarySnippets?: LibrarySnippet[];
  history?: AskAiTurn[];
}): Promise<AskAiResponse> {
  const ai = getAiClient();
  const systemInstruction = buildSystemInstruction(librarySnippets);

  const historyLines = history
    .slice(-4)
    .map((h) => `User: ${h.question}\nAssistant: ${h.answer}`)
    .join('\n\n');

  const prompt = historyLines
    ? `Previous context:\n${historyLines}\n\nFollow-up question: ${question}`
    : question;

  try {
    const response = await generateWithRetry(ai, prompt, systemInstruction, true);
    const text = (response.text || '').trim();
    const sources = extractSources(response as Parameters<typeof extractSources>[0]);
    if (!text) {
      throw new AskAiError('The AI returned an empty response. Try rephrasing your question.', 502);
    }
    return {
      answer: text,
      sources,
      usedWebSearch: sources.length > 0,
    };
  } catch (err) {
    if (err instanceof AskAiError) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    // If googleSearch tool is rejected with 400 on a restricted key/environment, retry cleanly without tool
    if (/\b400\b/.test(msg) && !/API_KEY_INVALID/i.test(msg)) {
      try {
        const fallbackRes = await generateWithRetry(ai, prompt, systemInstruction, false);
        const text = (fallbackRes.text || '').trim();
        if (text) {
          return { answer: text, sources: [], usedWebSearch: false };
        }
      } catch (innerErr) {
        throw mapGeminiError(innerErr);
      }
    }
    throw mapGeminiError(err);
  }
}
