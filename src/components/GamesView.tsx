import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../utils/i18n';
import { JohnIcon } from './Icons';
import { Golf3DGame } from './golf/Golf3DGame';

export type GameId = 'tetris' | 'arcade-breaker' | 'golf';

type TetrisStateMode = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type BreakerStateMode = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'STAGE_CLEAR' | 'GAME_OVER';

const BEST_TETRIS_KEY = 'john_games_best_tetris';
const BEST_BREAKER_KEY = 'john_games_best_breaker';
const SFX_MUTED_KEY = 'john_games_sfx_muted';
const CALM_BGM_SRC = '/assets/aistudio/sub_clair-calm-music-637771_76d048c5.mp3';

function readBestScore(key: string): number {
  try {
    const val = Number(window.localStorage.getItem(key));
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(key: string, score: number) {
  try {
    window.localStorage.setItem(key, String(Math.floor(score)));
  } catch {
    // ignore storage limits
  }
}

function createSfxPlayer(mutedRef: { current: boolean }) {
  let ctx: AudioContext | null = null;
  let masterOut: AudioNode | null = null;

  const ensureCtx = () => {
    if (mutedRef.current) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      try {
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-12, ctx.currentTime);
        compressor.knee.setValueAtTime(14, ctx.currentTime);
        compressor.ratio.setValueAtTime(8, ctx.currentTime);
        compressor.attack.setValueAtTime(0.002, ctx.currentTime);
        compressor.release.setValueAtTime(0.12, ctx.currentTime);

        const makeup = ctx.createGain();
        makeup.gain.setValueAtTime(1.35, ctx.currentTime);

        compressor.connect(makeup);
        makeup.connect(ctx.destination);
        masterOut = compressor;
      } catch {
        masterOut = ctx.destination;
      }
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const beep = (
    freq: number,
    duration = 0.08,
    type: OscillatorType = 'triangle',
    gainPeak = 0.42,
    endFreq?: number,
    harmonicGain = 0
  ) => {
    const audio = ensureCtx();
    if (!audio || !masterOut) return;
    try {
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (endFreq !== undefined && endFreq > 20) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      const attack = Math.min(0.005, duration * 0.15);
      const holdPoint = now + Math.max(attack + 0.006, duration * 0.45);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + attack);
      gain.gain.linearRampToValueAtTime(gainPeak * 0.72, holdPoint);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(masterOut);
      osc.start(now);
      osc.stop(now + duration + 0.015);

      if (harmonicGain > 0) {
        const harm = audio.createOscillator();
        const hGain = audio.createGain();
        harm.type = 'sine';
        harm.frequency.setValueAtTime(Math.max(80, freq * 2), now);
        if (endFreq !== undefined && endFreq > 20) {
          harm.frequency.exponentialRampToValueAtTime(endFreq * 2, now + duration);
        }
        hGain.gain.setValueAtTime(0.0001, now);
        hGain.gain.linearRampToValueAtTime(gainPeak * harmonicGain, now + attack);
        hGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.85);
        harm.connect(hGain);
        hGain.connect(masterOut);
        harm.start(now);
        harm.stop(now + duration + 0.015);
      }
    } catch {
      // ignore audio context errors
    }
  };

  return {
    unlock: () => {
      void ensureCtx();
    },
    move: () => beep(310, 0.055, 'triangle', 0.3, 350),
    rotate: () => beep(460, 0.075, 'triangle', 0.36, 590, 0.25),
    drop: () => beep(210, 0.12, 'triangle', 0.56, 85, 0.3),
    line: (count: number) => {
      const base = count >= 4 ? 540 : 410;
      beep(base, 0.12, 'triangle', 0.5, base * 1.08, 0.35);
      window.setTimeout(() => beep(base * 1.25, 0.14, 'triangle', 0.52, base * 1.32, 0.35), 55);
      if (count >= 4) {
        window.setTimeout(() => beep(base * 1.5, 0.18, 'triangle', 0.58, base * 1.6, 0.4), 115);
      }
    },
    paddle: () => beep(360, 0.08, 'triangle', 0.48, 460, 0.3),
    brick: (broken: boolean) =>
      beep(
        broken ? 620 : 410,
        broken ? 0.1 : 0.065,
        'triangle',
        broken ? 0.52 : 0.4,
        broken ? 840 : 340,
        broken ? 0.4 : 0.2
      ),
    powerup: () => {
      beep(520, 0.09, 'triangle', 0.48, 640, 0.35);
      window.setTimeout(() => beep(760, 0.13, 'triangle', 0.54, 920, 0.4), 60);
    },
    loseLife: () => {
      beep(260, 0.14, 'sawtooth', 0.36, 190);
      window.setTimeout(() => beep(180, 0.22, 'sawtooth', 0.38, 110), 95);
    },
    stageClear: () => {
      beep(440, 0.11, 'triangle', 0.5, undefined, 0.35);
      window.setTimeout(() => beep(554, 0.11, 'triangle', 0.52, undefined, 0.35), 80);
      window.setTimeout(() => beep(659, 0.2, 'triangle', 0.58, undefined, 0.4), 160);
    },
    gameOver: () => {
      beep(320, 0.14, 'triangle', 0.48, 280);
      window.setTimeout(() => beep(245, 0.16, 'triangle', 0.48, 210), 110);
      window.setTimeout(() => beep(180, 0.26, 'triangle', 0.52, 130), 220);
    },
    golfPutt: (power01: number) => {
      beep(220 + power01 * 140, 0.095, 'triangle', 0.54 + power01 * 0.14, 95, 0.45);
      beep(520 + power01 * 180, 0.035, 'sine', 0.36 + power01 * 0.12, 240);
    },
    golfWall: () => beep(290, 0.065, 'triangle', 0.46, 165, 0.35),
    golfBumper: () => {
      beep(540, 0.08, 'triangle', 0.5, 760, 0.35);
      window.setTimeout(() => beep(740, 0.09, 'triangle', 0.48, 940, 0.35), 40);
    },
    golfSplash: () => {
      beep(270, 0.12, 'sawtooth', 0.36, 95);
      window.setTimeout(() => beep(420, 0.14, 'sine', 0.46, 680, 0.25), 55);
    },
    golfCup: (underPar: boolean) => {
      beep(523, 0.11, 'triangle', 0.54, undefined, 0.35);
      window.setTimeout(() => beep(659, 0.12, 'triangle', 0.56, undefined, 0.4), 75);
      if (underPar) {
        window.setTimeout(() => beep(784, 0.2, 'triangle', 0.62, undefined, 0.45), 150);
      }
    },
    dispose: () => {
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
        masterOut = null;
      }
    },
  };
}

// ============================================================
// TETRIS
// ============================================================

const TETRIS_COLS = 10;
const TETRIS_ROWS = 20;
const TETRIS_CELL = 28;

type PieceKey = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

interface TetrominoDef {
  key: PieceKey;
  color: string;
  hi: string;
  matrix: number[][];
}

const TETROMINOES: Record<PieceKey, TetrominoDef> = {
  I: {
    key: 'I',
    color: '#38bdf8',
    hi: '#bae6fd',
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  O: {
    key: 'O',
    color: '#facc15',
    hi: '#fef08a',
    matrix: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    key: 'T',
    color: '#c084fc',
    hi: '#e9d5ff',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  S: {
    key: 'S',
    color: '#a3e635',
    hi: '#ecfccb',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  Z: {
    key: 'Z',
    color: '#fb7185',
    hi: '#fecdd3',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
  J: {
    key: 'J',
    color: '#60a5fa',
    hi: '#bfdbfe',
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    key: 'L',
    color: '#fb923c',
    hi: '#fed7aa',
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
};

const PIECE_KEYS: PieceKey[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

function makeEmptyBoard(): (PieceKey | null)[][] {
  return Array.from({ length: TETRIS_ROWS }, () => Array<PieceKey | null>(TETRIS_COLS).fill(null));
}

function shuffledBag(): PieceKey[] {
  const bag = [...PIECE_KEYS];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function rotateMatrix(matrix: number[][], dir: 1 | -1): number[][] {
  const n = matrix.length;
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (dir === 1) {
        out[c][n - 1 - r] = matrix[r][c];
      } else {
        out[n - 1 - c][r] = matrix[r][c];
      }
    }
  }
  return out;
}

function collides(
  board: (PieceKey | null)[][],
  matrix: number[][],
  px: number,
  py: number
): boolean {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;
      const gx = px + c;
      const gy = py + r;
      if (gx < 0 || gx >= TETRIS_COLS || gy >= TETRIS_ROWS) return true;
      if (gy >= 0 && board[gy][gx] !== null) return true;
    }
  }
  return false;
}

function MiniPiecePreview({ pieceKey }: { pieceKey: PieceKey | null }) {
  if (!pieceKey) {
    return <div className="game-mini-empty">empty</div>;
  }
  const def = TETROMINOES[pieceKey];
  const rows = def.matrix;
  return (
    <div
      className="game-mini-grid"
      style={{ gridTemplateColumns: `repeat(${rows[0].length}, 14px)` }}
      aria-label={pieceKey}
    >
      {rows.flatMap((row, r) =>
        row.map((cell, c) => (
          <span
            key={`${r}-${c}`}
            className="game-mini-cell"
            style={
              cell
                ? { backgroundColor: def.color, boxShadow: `inset 2px 2px 0 ${def.hi}` }
                : { backgroundColor: 'transparent' }
            }
          />
        ))
      )}
    </div>
  );
}

function TetrisGame({ sfx }: { sfx: ReturnType<typeof createSfxPlayer> }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<TetrisStateMode>('TITLE_MENU');
  const modeRef = useRef<TetrisStateMode>('TITLE_MENU');

  const [hud, setHud] = useState(() => ({
    score: 0,
    best: readBestScore(BEST_TETRIS_KEY),
    lines: 0,
    level: 1,
    hold: null as PieceKey | null,
    queue: [] as PieceKey[],
    banner: '',
  }));

  const stateRef = useRef({
    board: makeEmptyBoard(),
    bag: [] as PieceKey[],
    queue: [] as PieceKey[],
    activeKey: 'T' as PieceKey,
    matrix: TETROMINOES.T.matrix,
    x: 3,
    y: 0,
    hold: null as PieceKey | null,
    canHold: true,
    score: 0,
    best: readBestScore(BEST_TETRIS_KEY),
    lines: 0,
    level: 1,
    combo: -1,
    banner: '',
    bannerTimer: 0,
    dropAccum: 0,
    lockTimer: 0,
    lockResets: 0,
    softDropping: false,
  });

  const syncMode = useCallback((next: TetrisStateMode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const syncHud = useCallback(() => {
    const st = stateRef.current;
    setHud({
      score: st.score,
      best: st.best,
      lines: st.lines,
      level: st.level,
      hold: st.hold,
      queue: st.queue.slice(0, 3),
      banner: st.banner,
    });
  }, []);

  const refillQueue = (st: typeof stateRef.current) => {
    while (st.queue.length < 5) {
      if (st.bag.length === 0) st.bag = shuffledBag();
      const next = st.bag.pop();
      if (next) st.queue.push(next);
    }
  };

  const spawnPiece = useCallback((st: typeof stateRef.current, specificKey?: PieceKey): boolean => {
    refillQueue(st);
    const key = specificKey ?? st.queue.shift()!;
    refillQueue(st);
    const def = TETROMINOES[key];
    const startX = Math.floor((TETRIS_COLS - def.matrix[0].length) / 2);
    const startY = key === 'I' ? -1 : 0;
    st.activeKey = key;
    st.matrix = def.matrix.map((row) => [...row]);
    st.x = startX;
    st.y = startY;
    st.lockTimer = 0;
    st.lockResets = 0;
    st.dropAccum = 0;
    if (collides(st.board, st.matrix, st.x, st.y)) {
      return false;
    }
    return true;
  }, []);

  const startNewGame = useCallback(() => {
    const st = stateRef.current;
    st.board = makeEmptyBoard();
    st.bag = shuffledBag();
    st.queue = [];
    st.hold = null;
    st.canHold = true;
    st.score = 0;
    st.lines = 0;
    st.level = 1;
    st.combo = -1;
    st.banner = '';
    st.bannerTimer = 0;
    st.softDropping = false;
    spawnPiece(st);
    syncHud();
    syncMode('PLAYING');
  }, [spawnPiece, syncHud, syncMode]);

  const lockActivePiece = useCallback(() => {
    const st = stateRef.current;
    for (let r = 0; r < st.matrix.length; r++) {
      for (let c = 0; c < st.matrix[r].length; c++) {
        if (!st.matrix[r][c]) continue;
        const gy = st.y + r;
        const gx = st.x + c;
        if (gy < 0) {
          sfx.gameOver();
          syncMode('GAME_OVER');
          syncHud();
          return;
        }
        st.board[gy][gx] = st.activeKey;
      }
    }

    let cleared = 0;
    for (let r = TETRIS_ROWS - 1; r >= 0; r--) {
      if (st.board[r].every((cell) => cell !== null)) {
        st.board.splice(r, 1);
        st.board.unshift(Array<PieceKey | null>(TETRIS_COLS).fill(null));
        cleared++;
        r++;
      }
    }

    if (cleared > 0) {
      const basePts = [0, 100, 300, 500, 800][cleared] || 800;
      st.combo += 1;
      const comboBonus = st.combo > 0 ? st.combo * 50 * st.level : 0;
      st.score += basePts * st.level + comboBonus;
      st.lines += cleared;
      st.level = Math.floor(st.lines / 10) + 1;
      const label = cleared === 4 ? 'tetris! +4 lines' : `${cleared} ${cleared === 1 ? 'line' : 'lines'}`;
      st.banner = st.combo > 0 ? `${label} · combo x${st.combo + 1}` : label;
      st.bannerTimer = 1400;
      sfx.line(cleared);
    } else {
      st.combo = -1;
      sfx.drop();
    }

    if (st.score > st.best) {
      st.best = st.score;
      saveBestScore(BEST_TETRIS_KEY, st.best);
    }

    st.canHold = true;
    const alive = spawnPiece(st);
    syncHud();
    if (!alive) {
      sfx.gameOver();
      syncMode('GAME_OVER');
    }
  }, [sfx, spawnPiece, syncHud, syncMode]);

  const tryShift = useCallback(
    (dx: number, dy: number): boolean => {
      if (modeRef.current !== 'PLAYING') return false;
      const st = stateRef.current;
      if (!collides(st.board, st.matrix, st.x + dx, st.y + dy)) {
        st.x += dx;
        st.y += dy;
        if (dx !== 0) {
          sfx.move();
          if (st.lockTimer > 0 && st.lockResets < 15) {
            st.lockTimer = 0;
            st.lockResets += 1;
          }
        }
        return true;
      }
      return false;
    },
    [sfx]
  );

  const tryRotate = useCallback(
    (dir: 1 | -1) => {
      if (modeRef.current !== 'PLAYING') return;
      const st = stateRef.current;
      if (st.activeKey === 'O') return;
      const rotated = rotateMatrix(st.matrix, dir);
      const kicks: [number, number][] = [
        [0, 0],
        [-1, 0],
        [1, 0],
        [-2, 0],
        [2, 0],
        [0, -1],
        [-1, -1],
        [1, -1],
      ];
      for (const [kx, ky] of kicks) {
        if (!collides(st.board, rotated, st.x + kx, st.y + ky)) {
          st.matrix = rotated;
          st.x += kx;
          st.y += ky;
          if (st.lockTimer > 0 && st.lockResets < 15) {
            st.lockTimer = 0;
            st.lockResets += 1;
          }
          sfx.rotate();
          return;
        }
      }
    },
    [sfx]
  );

  const hardDrop = useCallback(() => {
    if (modeRef.current !== 'PLAYING') return;
    const st = stateRef.current;
    let dropped = 0;
    while (!collides(st.board, st.matrix, st.x, st.y + 1)) {
      st.y += 1;
      dropped += 1;
    }
    st.score += dropped * 2;
    if (st.score > st.best) {
      st.best = st.score;
      saveBestScore(BEST_TETRIS_KEY, st.best);
    }
    lockActivePiece();
  }, [lockActivePiece]);

  const holdPiece = useCallback(() => {
    if (modeRef.current !== 'PLAYING') return;
    const st = stateRef.current;
    if (!st.canHold) return;
    const prevHold = st.hold;
    st.hold = st.activeKey;
    st.canHold = false;
    sfx.rotate();
    const alive = prevHold ? spawnPiece(st, prevHold) : spawnPiece(st);
    syncHud();
    if (!alive) {
      sfx.gameOver();
      syncMode('GAME_OVER');
    }
  }, [sfx, spawnPiece, syncHud, syncMode]);

  const togglePause = useCallback(() => {
    if (modeRef.current === 'PLAYING') {
      syncMode('PAUSED');
    } else if (modeRef.current === 'PAUSED') {
      syncMode('PLAYING');
    }
  }, [syncMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'p' || key === 'escape') {
        if (modeRef.current === 'PLAYING' || modeRef.current === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }
      if (key === 'r' && modeRef.current !== 'TITLE_MENU') {
        e.preventDefault();
        startNewGame();
        return;
      }
      if (modeRef.current === 'TITLE_MENU' && (e.code === 'Space' || key === 'enter')) {
        e.preventDefault();
        startNewGame();
        return;
      }
      if (modeRef.current !== 'PLAYING') return;

      if (e.key === 'ArrowLeft' || key === 'a') {
        e.preventDefault();
        tryShift(-1, 0);
      } else if (e.key === 'ArrowRight' || key === 'd') {
        e.preventDefault();
        tryShift(1, 0);
      } else if (e.key === 'ArrowDown' || key === 's') {
        e.preventDefault();
        stateRef.current.softDropping = true;
      } else if (e.key === 'ArrowUp' || key === 'w' || key === 'x') {
        e.preventDefault();
        tryRotate(1);
      } else if (key === 'z') {
        e.preventDefault();
        tryRotate(-1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        hardDrop();
      } else if (key === 'c' || e.key === 'Shift') {
        e.preventDefault();
        holdPiece();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === 'ArrowDown' || key === 's') {
        stateRef.current.softDropping = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [hardDrop, holdPiece, startNewGame, togglePause, tryRotate, tryShift]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawCell = (
      ctx: CanvasRenderingContext2D,
      gx: number,
      gy: number,
      color: string,
      hi: string,
      alpha = 1
    ) => {
      if (gy < 0) return;
      const x = gx * TETRIS_CELL;
      const y = gy * TETRIS_CELL;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x + 1, y + 1, TETRIS_CELL - 2, TETRIS_CELL - 2);
      ctx.fillStyle = hi;
      ctx.fillRect(x + 2, y + 2, TETRIS_CELL - 4, 3);
      ctx.fillRect(x + 2, y + 2, 3, TETRIS_CELL - 4);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 2, y + TETRIS_CELL - 5, TETRIS_CELL - 4, 3);
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      const st = stateRef.current;

      if (st.bannerTimer > 0) {
        st.bannerTimer = Math.max(0, st.bannerTimer - dt);
        if (st.bannerTimer === 0 && st.banner) {
          st.banner = '';
          syncHud();
        }
      }

      if (modeRef.current === 'PLAYING') {
        const baseInterval = Math.max(95, 780 - (st.level - 1) * 65);
        const interval = st.softDropping ? Math.min(48, baseInterval) : baseInterval;
        st.dropAccum += dt;

        if (st.dropAccum >= interval) {
          st.dropAccum = 0;
          if (!collides(st.board, st.matrix, st.x, st.y + 1)) {
            st.y += 1;
            st.lockTimer = 0;
            if (st.softDropping) {
              st.score += 1;
              if (st.score > st.best) {
                st.best = st.score;
                saveBestScore(BEST_TETRIS_KEY, st.best);
              }
              syncHud();
            }
          }
        }

        if (collides(st.board, st.matrix, st.x, st.y + 1)) {
          st.lockTimer += dt;
          if (st.lockTimer >= 460) {
            lockActivePiece();
          }
        } else {
          st.lockTimer = 0;
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const logicalW = TETRIS_COLS * TETRIS_CELL;
        const logicalH = TETRIS_ROWS * TETRIS_CELL;
        if (canvas.width !== logicalW * dpr || canvas.height !== logicalH * dpr) {
          canvas.width = logicalW * dpr;
          canvas.height = logicalH * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.fillStyle = '#181e16';
          ctx.fillRect(0, 0, logicalW, logicalH);

          // Grid lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
          ctx.lineWidth = 1;
          for (let c = 1; c < TETRIS_COLS; c++) {
            ctx.beginPath();
            ctx.moveTo(c * TETRIS_CELL + 0.5, 0);
            ctx.lineTo(c * TETRIS_CELL + 0.5, logicalH);
            ctx.stroke();
          }
          for (let r = 1; r < TETRIS_ROWS; r++) {
            ctx.beginPath();
            ctx.moveTo(0, r * TETRIS_CELL + 0.5);
            ctx.lineTo(logicalW, r * TETRIS_CELL + 0.5);
            ctx.stroke();
          }

          // Locked cells
          for (let r = 0; r < TETRIS_ROWS; r++) {
            for (let c = 0; c < TETRIS_COLS; c++) {
              const cell = st.board[r][c];
              if (cell) {
                const def = TETROMINOES[cell];
                drawCell(ctx, c, r, def.color, def.hi, 1);
              }
            }
          }

          // Ghost + active piece
          if (modeRef.current !== 'TITLE_MENU') {
            let ghostY = st.y;
            while (!collides(st.board, st.matrix, st.x, ghostY + 1)) {
              ghostY += 1;
            }
            const activeDef = TETROMINOES[st.activeKey];
            for (let r = 0; r < st.matrix.length; r++) {
              for (let c = 0; c < st.matrix[r].length; c++) {
                if (!st.matrix[r][c]) continue;
                if (ghostY !== st.y && ghostY + r >= 0) {
                  const gx = (st.x + c) * TETRIS_CELL;
                  const gy = (ghostY + r) * TETRIS_CELL;
                  ctx.strokeStyle = 'rgba(198, 255, 53, 0.42)';
                  ctx.lineWidth = 1.5;
                  ctx.strokeRect(gx + 2, gy + 2, TETRIS_CELL - 4, TETRIS_CELL - 4);
                }
                drawCell(ctx, st.x + c, st.y + r, activeDef.color, activeDef.hi, 1);
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [lockActivePiece, syncHud]);

  return (
    <div className="game-arena-grid tetris-layout">
      <div className="game-stage-panel">
        <div className="game-canvas-frame tetris-frame">
          <canvas
            ref={canvasRef}
            className="game-canvas tetris-canvas"
          />
          {mode !== 'PLAYING' && (
            <div className="game-overlay">
              <p className="game-overlay-eyebrow">
                {mode === 'TITLE_MENU'
                  ? 'puzzle arcade'
                  : mode === 'PAUSED'
                    ? 'game paused'
                    : 'game over'}
              </p>
              <h2 className="game-overlay-title">
                {mode === 'TITLE_MENU'
                  ? 'tetris'
                  : mode === 'PAUSED'
                    ? 'paused'
                    : `score ${hud.score}`}
              </h2>
              <p className="game-overlay-copy">
                {mode === 'TITLE_MENU'
                  ? 'clear horizontal lines by rotating and placing falling tetrominoes. level speeds up every 10 lines.'
                  : mode === 'PAUSED'
                    ? 'press resume or p to jump back in.'
                    : `lines cleared: ${hud.lines} · level ${hud.level} · best ${hud.best}`}
              </p>
              <div className="game-overlay-actions">
                {mode === 'PAUSED' ? (
                  <>
                    <button type="button" className="primary-button" onClick={togglePause}>
                      resume
                    </button>
                    <button type="button" className="secondary-button" onClick={startNewGame}>
                      restart
                    </button>
                  </>
                ) : (
                  <button type="button" className="primary-button" onClick={startNewGame}>
                    {mode === 'TITLE_MENU' ? 'start game' : 'play again'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="game-touch-bar tetris-touch-bar" aria-label="touch controls">
          <button type="button" className="secondary-button" onClick={() => tryShift(-1, 0)}>
            ◀ left
          </button>
          <button type="button" className="secondary-button" onClick={() => tryShift(0, 1)}>
            ▼ drop
          </button>
          <button type="button" className="secondary-button" onClick={() => tryShift(1, 0)}>
            right ▶
          </button>
          <button type="button" className="secondary-button" onClick={() => tryRotate(1)}>
            rotate
          </button>
          <button type="button" className="secondary-button" onClick={holdPiece}>
            hold
          </button>
          <button type="button" className="primary-button" onClick={hardDrop}>
            slam
          </button>
        </div>
      </div>

      <aside className="game-sidebar">
        <div className="game-stat-card game-stats-card tetris-stats-card">
          <div className="game-stat-row">
            <span>score</span>
            <strong className="mono-num">{hud.score}</strong>
          </div>
          <div className="game-stat-row">
            <span>best</span>
            <strong className="mono-num">{hud.best}</strong>
          </div>
          <div className="game-stat-row">
            <span>lines</span>
            <strong className="mono-num">{hud.lines}</strong>
          </div>
          <div className="game-stat-row">
            <span>level</span>
            <strong className="mono-num">{hud.level}</strong>
          </div>
          {hud.banner && <div className="game-combo-note">{hud.banner}</div>}
        </div>

        <div className="game-preview-pair">
          <div className="game-stat-card">
            <div className="game-panel-label">hold (c)</div>
            <div className="game-mini-wrap">
              <MiniPiecePreview pieceKey={hud.hold} />
            </div>
          </div>
          <div className="game-stat-card">
            <div className="game-panel-label">next up</div>
            <div className="game-next-stack">
              {hud.queue.map((k, idx) => (
                <div key={`${k}-${idx}`} className="game-mini-wrap">
                  <MiniPiecePreview pieceKey={k} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="game-stat-card game-controls-card">
          <div className="game-panel-label game-desktop-only">controls</div>
          <ul className="game-controls-list game-desktop-only">
            <li>
              <span>move</span>
              <span className="mono-num">← → / a d</span>
            </li>
            <li>
              <span>rotate</span>
              <span className="mono-num">↑ w x / z</span>
            </li>
            <li>
              <span>soft / hard drop</span>
              <span className="mono-num">↓ / space</span>
            </li>
            <li>
              <span>hold / pause</span>
              <span className="mono-num">c / p</span>
            </li>
          </ul>
          <div className="game-sidebar-actions">
            {mode === 'PLAYING' || mode === 'PAUSED' ? (
              <button type="button" className="secondary-button" onClick={togglePause}>
                {mode === 'PAUSED' ? 'resume' : 'pause'}
              </button>
            ) : null}
            <button type="button" className="secondary-button" onClick={startNewGame}>
              {mode === 'TITLE_MENU' ? 'start' : 'restart'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ============================================================
// ARCADE BREAKER
// ============================================================

const BREAKER_W = 640;
const BREAKER_H = 440;
const PADDLE_BASE_W = 104;
const PADDLE_H = 14;
const PADDLE_Y = BREAKER_H - 32;
const BALL_R = 7;

type PowerUpKind = 'wide' | 'multi' | 'slow' | 'life';

interface BreakerBrick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  color: string;
  hi: string;
  points: number;
}

interface BreakerBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  attached: boolean;
}

interface BreakerPowerUp {
  x: number;
  y: number;
  vy: number;
  kind: PowerUpKind;
}

interface BreakerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const BRICK_PALETTE: Record<number, { color: string; hi: string }> = {
  1: { color: '#a3e635', hi: '#ecfccb' },
  2: { color: '#38bdf8', hi: '#bae6fd' },
  3: { color: '#fb923c', hi: '#fed7aa' },
  4: { color: '#f43f5e', hi: '#fecdd3' },
};

function buildBreakerStage(stageNum: number): BreakerBrick[] {
  const cols = 10;
  const rows = 6;
  const padX = 28;
  const topY = 54;
  const gap = 6;
  const brickW = Math.floor((BREAKER_W - padX * 2 - gap * (cols - 1)) / cols);
  const brickH = 20;
  const layoutIndex = (stageNum - 1) % 4;
  const bricks: BreakerBrick[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let hp = 0;
      if (layoutIndex === 0) {
        // Classic wall
        hp = r < 2 ? 2 : 1;
      } else if (layoutIndex === 1) {
        // Twin fortress with center gap
        if (c === 4 || c === 5) {
          hp = r < 2 ? 2 : 0;
        } else {
          hp = r === 0 ? 3 : r < 3 ? 2 : 1;
        }
      } else if (layoutIndex === 2) {
        // Diamond vault
        const dist = Math.abs(c - 4.5) + Math.abs(r - 2.5);
        if (dist <= 4.5) {
          hp = dist <= 1.6 ? 3 : dist <= 3.1 ? 2 : 1;
        }
      } else {
        // Staggered cascade
        if ((r + c) % 2 === 0 || r < 2) {
          hp = r === 0 ? 3 : r < 3 ? 2 : 1;
        }
      }
      if (hp <= 0) continue;
      const clampedHp = Math.min(4, hp + Math.floor((stageNum - 1) / 4));
      const pal = BRICK_PALETTE[Math.min(4, clampedHp)];
      bricks.push({
        x: padX + c * (brickW + gap),
        y: topY + r * (brickH + gap),
        w: brickW,
        h: brickH,
        hp: clampedHp,
        maxHp: clampedHp,
        color: pal.color,
        hi: pal.hi,
        points: clampedHp * 50,
      });
    }
  }
  return bricks;
}

function ArcadeBreakerGame({ sfx }: { sfx: ReturnType<typeof createSfxPlayer> }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<BreakerStateMode>('TITLE_MENU');
  const modeRef = useRef<BreakerStateMode>('TITLE_MENU');

  const [hud, setHud] = useState(() => ({
    score: 0,
    best: readBestScore(BEST_BREAKER_KEY),
    stage: 1,
    lives: 3,
    bricksLeft: 0,
    wideSec: 0,
    slowSec: 0,
    ballCount: 1,
    combo: 0,
  }));

  const stateRef = useRef({
    paddleX: (BREAKER_W - PADDLE_BASE_W) / 2,
    paddleW: PADDLE_BASE_W,
    keys: { left: false, right: false },
    balls: [] as BreakerBall[],
    bricks: buildBreakerStage(1),
    powerUps: [] as BreakerPowerUp[],
    particles: [] as BreakerParticle[],
    score: 0,
    best: readBestScore(BEST_BREAKER_KEY),
    stage: 1,
    lives: 3,
    combo: 0,
    wideMs: 0,
    slowMs: 0,
  });

  const syncMode = useCallback((next: BreakerStateMode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const syncHud = useCallback(() => {
    const st = stateRef.current;
    setHud({
      score: st.score,
      best: st.best,
      stage: st.stage,
      lives: st.lives,
      bricksLeft: st.bricks.length,
      wideSec: Math.ceil(st.wideMs / 1000),
      slowSec: Math.ceil(st.slowMs / 1000),
      ballCount: st.balls.length,
      combo: st.combo,
    });
  }, []);

  const resetBallOnPaddle = useCallback((st: typeof stateRef.current) => {
    const speed = Math.min(470, 310 + (st.stage - 1) * 26);
    st.balls = [
      {
        x: st.paddleX + st.paddleW / 2,
        y: PADDLE_Y - BALL_R - 1,
        vx: speed * 0.42,
        vy: -speed * 0.9,
        attached: true,
      },
    ];
    st.combo = 0;
  }, []);

  const startStage = useCallback(
    (stageNum: number, resetScore: boolean) => {
      const st = stateRef.current;
      if (resetScore) {
        st.score = 0;
        st.lives = 3;
      }
      st.stage = stageNum;
      st.wideMs = 0;
      st.slowMs = 0;
      st.paddleW = PADDLE_BASE_W;
      st.paddleX = (BREAKER_W - PADDLE_BASE_W) / 2;
      st.bricks = buildBreakerStage(stageNum);
      st.powerUps = [];
      st.particles = [];
      resetBallOnPaddle(st);
      syncHud();
      syncMode('PLAYING');
    },
    [resetBallOnPaddle, syncHud, syncMode]
  );

  const launchBalls = useCallback(() => {
    if (modeRef.current !== 'PLAYING') return;
    const st = stateRef.current;
    let launched = false;
    for (const b of st.balls) {
      if (b.attached) {
        b.attached = false;
        launched = true;
      }
    }
    if (launched) sfx.paddle();
  }, [sfx]);

  const togglePause = useCallback(() => {
    if (modeRef.current === 'PLAYING') {
      syncMode('PAUSED');
    } else if (modeRef.current === 'PAUSED') {
      syncMode('PLAYING');
    }
  }, [syncMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'p' || key === 'escape') {
        if (modeRef.current === 'PLAYING' || modeRef.current === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }
      if (e.key === 'ArrowLeft' || key === 'a') {
        if (modeRef.current === 'PLAYING') e.preventDefault();
        stateRef.current.keys.left = true;
      } else if (e.key === 'ArrowRight' || key === 'd') {
        if (modeRef.current === 'PLAYING') e.preventDefault();
        stateRef.current.keys.right = true;
      } else if (e.code === 'Space') {
        if (modeRef.current === 'TITLE_MENU') {
          e.preventDefault();
          startStage(1, true);
        } else if (modeRef.current === 'STAGE_CLEAR') {
          e.preventDefault();
          startStage(stateRef.current.stage + 1, false);
        } else if (modeRef.current === 'PLAYING') {
          e.preventDefault();
          launchBalls();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || key === 'a') {
        stateRef.current.keys.left = false;
      } else if (e.key === 'ArrowRight' || key === 'd') {
        stateRef.current.keys.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [launchBalls, startStage, togglePause]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;
    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const spawnParticles = (x: number, y: number, color: string) => {
      if (reducedMotion) return;
      const st = stateRef.current;
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        const spd = 65 + Math.random() * 110;
        st.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35,
          color,
        });
      }
    };

    const applyPowerUp = (kind: PowerUpKind) => {
      const st = stateRef.current;
      sfx.powerup();
      if (kind === 'wide') {
        st.wideMs = 12000;
        st.paddleW = 148;
        st.paddleX = Math.min(st.paddleX, BREAKER_W - st.paddleW);
      } else if (kind === 'slow') {
        st.slowMs = 10000;
      } else if (kind === 'life') {
        st.lives = Math.min(5, st.lives + 1);
      } else if (kind === 'multi') {
        const src = st.balls[0];
        if (src && st.balls.length < 4) {
          const spd = Math.hypot(src.vx, src.vy) || 330;
          st.balls.push(
            { x: src.x, y: src.y, vx: spd * 0.55, vy: -Math.abs(spd * 0.83), attached: false },
            { x: src.x, y: src.y, vx: -spd * 0.55, vy: -Math.abs(spd * 0.83), attached: false }
          );
        }
      }
      syncHud();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const st = stateRef.current;

      if (modeRef.current === 'PLAYING') {
        const paddleSpeed = 520;
        if (st.keys.left) st.paddleX -= paddleSpeed * dt;
        if (st.keys.right) st.paddleX += paddleSpeed * dt;
        st.paddleX = Math.max(8, Math.min(BREAKER_W - st.paddleW - 8, st.paddleX));

        if (st.wideMs > 0) {
          st.wideMs = Math.max(0, st.wideMs - dt * 1000);
          if (st.wideMs === 0) {
            st.paddleW = PADDLE_BASE_W;
            st.paddleX = Math.min(st.paddleX, BREAKER_W - st.paddleW - 8);
          }
        }
        if (st.slowMs > 0) {
          st.slowMs = Math.max(0, st.slowMs - dt * 1000);
        }

        const speedFactor = st.slowMs > 0 ? 0.68 : 1;
        const survivingBalls: BreakerBall[] = [];

        for (const ball of st.balls) {
          if (ball.attached) {
            ball.x = st.paddleX + st.paddleW / 2;
            ball.y = PADDLE_Y - BALL_R - 1;
            survivingBalls.push(ball);
            continue;
          }

          const steps = 3;
          const subDt = (dt * speedFactor) / steps;
          let fellOut = false;

          for (let s = 0; s < steps; s++) {
            ball.x += ball.vx * subDt;
            ball.y += ball.vy * subDt;

            if (ball.x - BALL_R <= 0) {
              ball.x = BALL_R;
              ball.vx = Math.abs(ball.vx);
              sfx.move();
            } else if (ball.x + BALL_R >= BREAKER_W) {
              ball.x = BREAKER_W - BALL_R;
              ball.vx = -Math.abs(ball.vx);
              sfx.move();
            }
            if (ball.y - BALL_R <= 0) {
              ball.y = BALL_R;
              ball.vy = Math.abs(ball.vy);
              sfx.move();
            }

            // Paddle collision
            if (
              ball.vy > 0 &&
              ball.y + BALL_R >= PADDLE_Y &&
              ball.y - BALL_R <= PADDLE_Y + PADDLE_H &&
              ball.x + BALL_R >= st.paddleX &&
              ball.x - BALL_R <= st.paddleX + st.paddleW
            ) {
              const hitPos = (ball.x - (st.paddleX + st.paddleW / 2)) / (st.paddleW / 2);
              const clamped = Math.max(-0.92, Math.min(0.92, hitPos));
              const speed = Math.hypot(ball.vx, ball.vy);
              const angle = clamped * (Math.PI * 0.36);
              ball.vx = speed * Math.sin(angle);
              ball.vy = -Math.abs(speed * Math.cos(angle));
              ball.y = PADDLE_Y - BALL_R - 0.5;
              st.combo = 0;
              sfx.paddle();
            }

            // Brick collision
            for (let i = st.bricks.length - 1; i >= 0; i--) {
              const br = st.bricks[i];
              const closestX = Math.max(br.x, Math.min(ball.x, br.x + br.w));
              const closestY = Math.max(br.y, Math.min(ball.y, br.y + br.h));
              const dx = ball.x - closestX;
              const dy = ball.y - closestY;
              if (dx * dx + dy * dy <= BALL_R * BALL_R) {
                const overlapX = Math.min(ball.x + BALL_R - br.x, br.x + br.w - (ball.x - BALL_R));
                const overlapY = Math.min(ball.y + BALL_R - br.y, br.y + br.h - (ball.y - BALL_R));
                if (overlapX < overlapY) {
                  ball.vx = -ball.vx;
                } else {
                  ball.vy = -ball.vy;
                }
                // Prevent near-horizontal traps
                const curSpd = Math.hypot(ball.vx, ball.vy);
                if (Math.abs(ball.vy) < curSpd * 0.25) {
                  ball.vy = (ball.vy >= 0 ? 1 : -1) * curSpd * 0.28;
                }

                br.hp -= 1;
                st.combo += 1;
                if (br.hp <= 0) {
                  st.bricks.splice(i, 1);
                  const comboMult = Math.min(4, 1 + Math.floor(st.combo / 4));
                  st.score += br.points * comboMult;
                  if (st.score > st.best) {
                    st.best = st.score;
                    saveBestScore(BEST_BREAKER_KEY, st.best);
                  }
                  spawnParticles(br.x + br.w / 2, br.y + br.h / 2, br.color);
                  sfx.brick(true);

                  // Chance to drop a power-up
                  if (Math.random() < 0.22 && st.powerUps.length < 3) {
                    const roll = Math.random();
                    const kind: PowerUpKind =
                      roll < 0.36 ? 'wide' : roll < 0.68 ? 'multi' : roll < 0.9 ? 'slow' : 'life';
                    st.powerUps.push({
                      x: br.x + br.w / 2,
                      y: br.y + br.h / 2,
                      vy: 135,
                      kind,
                    });
                  }
                } else {
                  const pal = BRICK_PALETTE[Math.min(4, br.hp)];
                  br.color = pal.color;
                  br.hi = pal.hi;
                  st.score += 15;
                  if (st.score > st.best) {
                    st.best = st.score;
                    saveBestScore(BEST_BREAKER_KEY, st.best);
                  }
                  sfx.brick(false);
                }
                syncHud();
                break;
              }
            }

            if (ball.y - BALL_R > BREAKER_H) {
              fellOut = true;
              break;
            }
          }

          if (!fellOut) survivingBalls.push(ball);
        }

        st.balls = survivingBalls;

        // Power-ups update
        for (let i = st.powerUps.length - 1; i >= 0; i--) {
          const p = st.powerUps[i];
          p.y += p.vy * dt;
          if (
            p.y + 10 >= PADDLE_Y &&
            p.y - 10 <= PADDLE_Y + PADDLE_H &&
            p.x + 14 >= st.paddleX &&
            p.x - 14 <= st.paddleX + st.paddleW
          ) {
            st.powerUps.splice(i, 1);
            applyPowerUp(p.kind);
            continue;
          }
          if (p.y > BREAKER_H + 20) {
            st.powerUps.splice(i, 1);
          }
        }

        // Particles update
        for (let i = st.particles.length - 1; i >= 0; i--) {
          const pt = st.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
          if (pt.life <= 0) st.particles.splice(i, 1);
        }

        if (st.bricks.length === 0) {
          st.score += 300 * st.stage;
          if (st.score > st.best) {
            st.best = st.score;
            saveBestScore(BEST_BREAKER_KEY, st.best);
          }
          sfx.stageClear();
          syncHud();
          syncMode('STAGE_CLEAR');
        } else if (st.balls.length === 0) {
          st.lives -= 1;
          if (st.lives <= 0) {
            sfx.gameOver();
            syncHud();
            syncMode('GAME_OVER');
          } else {
            sfx.loseLife();
            resetBallOnPaddle(st);
            syncHud();
          }
        }

        hudAccum += dt;
        if (hudAccum >= 0.25) {
          hudAccum = 0;
          syncHud();
        }
      }

      // Render canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== BREAKER_W * dpr || canvas.height !== BREAKER_H * dpr) {
          canvas.width = BREAKER_W * dpr;
          canvas.height = BREAKER_H * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.fillStyle = '#181e16';
          ctx.fillRect(0, 0, BREAKER_W, BREAKER_H);

          // Subtle background grid
          ctx.strokeStyle = 'rgba(255,255,255,0.035)';
          ctx.lineWidth = 1;
          for (let x = 32; x < BREAKER_W; x += 32) {
            ctx.beginPath();
            ctx.moveTo(x + 0.5, 0);
            ctx.lineTo(x + 0.5, BREAKER_H);
            ctx.stroke();
          }

          // Bricks
          for (const br of st.bricks) {
            ctx.fillStyle = br.color;
            ctx.fillRect(br.x, br.y, br.w, br.h);
            ctx.fillStyle = br.hi;
            ctx.fillRect(br.x + 1, br.y + 1, br.w - 2, 3);
            if (br.hp > 1) {
              ctx.strokeStyle = 'rgba(24, 30, 22, 0.55)';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(br.x + 1.5, br.y + 1.5, br.w - 3, br.h - 3);
            }
          }

          // PowerUps
          for (const p of st.powerUps) {
            const bg =
              p.kind === 'wide'
                ? '#38bdf8'
                : p.kind === 'multi'
                  ? '#c6ff35'
                  : p.kind === 'slow'
                    ? '#facc15'
                    : '#fb7185';
            const text = p.kind === 'wide' ? 'W' : p.kind === 'multi' ? 'M' : p.kind === 'slow' ? 'S' : '+';
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.roundRect(p.x - 13, p.y - 9, 26, 18, 6);
            ctx.fill();
            ctx.fillStyle = '#17200f';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, p.x, p.y + 0.5);
          }

          // Particles
          for (const pt of st.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / 0.35);
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
            ctx.restore();
          }

          // Paddle
          ctx.fillStyle = st.wideMs > 0 ? '#38bdf8' : '#c6ff35';
          ctx.beginPath();
          ctx.roundRect(st.paddleX, PADDLE_Y, st.paddleW, PADDLE_H, 7);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillRect(st.paddleX + 6, PADDLE_Y + 2, st.paddleW - 12, 2.5);

          // Balls
          for (const ball of st.balls) {
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#c6ff35';
            ctx.beginPath();
            ctx.arc(ball.x - 2, ball.y - 2, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [resetBallOnPaddle, sfx, syncHud, syncMode]);

  const handlePointerMove = (clientX: number) => {
    if (modeRef.current !== 'PLAYING') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * BREAKER_W;
    const st = stateRef.current;
    st.paddleX = Math.max(8, Math.min(BREAKER_W - st.paddleW - 8, relX - st.paddleW / 2));
  };

  return (
    <div className="game-arena-grid breaker-layout">
      <div className="game-stage-panel">
        <div className="game-canvas-frame breaker-frame">
          <canvas
            ref={canvasRef}
            className="game-canvas breaker-canvas"
            onMouseMove={(e) => handlePointerMove(e.clientX)}
            onTouchStart={(e) => {
              if (e.touches[0]) handlePointerMove(e.touches[0].clientX);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) handlePointerMove(e.touches[0].clientX);
            }}
            onClick={launchBalls}
          />
          {mode !== 'PLAYING' && (
            <div className="game-overlay">
              <p className="game-overlay-eyebrow">
                {mode === 'TITLE_MENU'
                  ? 'paddle arcade'
                  : mode === 'STAGE_CLEAR'
                    ? `stage ${hud.stage} complete`
                    : mode === 'PAUSED'
                      ? 'game paused'
                      : 'game over'}
              </p>
              <h2 className="game-overlay-title">
                {mode === 'TITLE_MENU'
                  ? 'arcade breaker'
                  : mode === 'STAGE_CLEAR'
                    ? 'wall cleared!'
                    : mode === 'PAUSED'
                      ? 'paused'
                      : `score ${hud.score}`}
              </h2>
              <p className="game-overlay-copy">
                {mode === 'TITLE_MENU'
                  ? 'steer the paddle by dragging, moving your mouse, or arrow keys; tap or press space to launch.'
                  : mode === 'STAGE_CLEAR'
                    ? `stage bonus awarded · current score ${hud.score}`
                    : mode === 'PAUSED'
                      ? 'press resume or p to continue breaking bricks.'
                      : `reached stage ${hud.stage} · best ${hud.best}`}
              </p>
              <div className="game-overlay-actions">
                {mode === 'PAUSED' ? (
                  <>
                    <button type="button" className="primary-button" onClick={togglePause}>
                      resume
                    </button>
                    <button type="button" className="secondary-button" onClick={() => startStage(1, true)}>
                      restart
                    </button>
                  </>
                ) : mode === 'STAGE_CLEAR' ? (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => startStage(hud.stage + 1, false)}
                  >
                    next stage
                  </button>
                ) : (
                  <button type="button" className="primary-button" onClick={() => startStage(1, true)}>
                    {mode === 'TITLE_MENU' ? 'start game' : 'play again'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="game-touch-bar breaker-touch-bar" aria-label="paddle controls">
          <button
            type="button"
            className="secondary-button"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              stateRef.current.keys.left = true;
            }}
            onPointerUp={() => {
              stateRef.current.keys.left = false;
            }}
            onPointerCancel={() => {
              stateRef.current.keys.left = false;
            }}
          >
            ◀ left
          </button>
          <button type="button" className="primary-button" onClick={launchBalls}>
            launch ball
          </button>
          <button
            type="button"
            className="secondary-button"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              stateRef.current.keys.right = true;
            }}
            onPointerUp={() => {
              stateRef.current.keys.right = false;
            }}
            onPointerCancel={() => {
              stateRef.current.keys.right = false;
            }}
          >
            right ▶
          </button>
        </div>
      </div>

      <aside className="game-sidebar">
        <div className="game-stat-card game-stats-card breaker-stats-card">
          <div className="game-stat-row">
            <span>score</span>
            <strong className="mono-num">{hud.score}</strong>
          </div>
          <div className="game-stat-row">
            <span>best</span>
            <strong className="mono-num">{hud.best}</strong>
          </div>
          <div className="game-stat-row">
            <span>stage</span>
            <strong className="mono-num">{hud.stage}</strong>
          </div>
          <div className="game-stat-row">
            <span>lives</span>
            <strong className="mono-num">{hud.lives}</strong>
          </div>
          <div className="game-stat-row">
            <span>bricks left</span>
            <strong className="mono-num">{hud.bricksLeft}</strong>
          </div>
          {(hud.wideSec > 0 || hud.slowSec > 0 || hud.ballCount > 1 || hud.combo >= 4) && (
            <div className="game-combo-note">
              {[
                hud.wideSec > 0 ? `wide ${hud.wideSec}s` : '',
                hud.slowSec > 0 ? `slow ${hud.slowSec}s` : '',
                hud.ballCount > 1 ? `${hud.ballCount} balls` : '',
                hud.combo >= 4 ? `combo x${Math.min(4, 1 + Math.floor(hud.combo / 4))}` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
          )}
        </div>

        <div className="game-stat-card breaker-powerups-card">
          <div className="game-panel-label">power-ups</div>
          <ul className="game-controls-list breaker-powerup-list">
            <li>
              <span>W</span>
              <span>wide paddle (12s)</span>
            </li>
            <li>
              <span>M</span>
              <span>multi-ball</span>
            </li>
            <li>
              <span>S</span>
              <span>slow ball (10s)</span>
            </li>
            <li>
              <span>+</span>
              <span>extra life</span>
            </li>
          </ul>
        </div>

        <div className="game-stat-card game-controls-card">
          <div className="game-panel-label game-desktop-only">controls</div>
          <ul className="game-controls-list game-desktop-only">
            <li>
              <span>steer</span>
              <span className="mono-num">mouse / ← →</span>
            </li>
            <li>
              <span>launch</span>
              <span className="mono-num">click / space</span>
            </li>
            <li>
              <span>pause</span>
              <span className="mono-num">p / esc</span>
            </li>
          </ul>
          <div className="game-sidebar-actions">
            {mode === 'PLAYING' || mode === 'PAUSED' ? (
              <button type="button" className="secondary-button" onClick={togglePause}>
                {mode === 'PAUSED' ? 'resume' : 'pause'}
              </button>
            ) : null}
            <button type="button" className="secondary-button" onClick={() => startStage(1, true)}>
              {mode === 'TITLE_MENU' ? 'start' : 'restart'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ============================================================
// MAIN GAMES APP SHELL
// ============================================================

function resolveInitialGame(raw?: string): GameId {
  if (raw === 'arcade-breaker') return 'arcade-breaker';
  if (raw === 'golf' || raw === 'putt-party' || raw === '3d-golf') return 'golf';
  return 'tetris';
}

export function GamesView({ initialGame }: { initialGame?: string }) {
  const { t } = useLanguage();
  const [activeGame, setActiveGame] = useState<GameId>(() => resolveInitialGame(initialGame));
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SFX_MUTED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const mutedRef = useRef(sfxMuted);
  mutedRef.current = sfxMuted;
  const activeGameRef = useRef<GameId>(activeGame);
  activeGameRef.current = activeGame;
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  const sfxRef = useRef<ReturnType<typeof createSfxPlayer> | null>(null);
  if (!sfxRef.current) {
    sfxRef.current = createSfxPlayer(mutedRef);
  }

  const golfSfx = useMemo(
    () => ({
      putt: (power01: number) => sfxRef.current?.golfPutt(power01),
      wall: () => sfxRef.current?.golfWall(),
      bumper: () => sfxRef.current?.golfBumper(),
      splash: () => sfxRef.current?.golfSplash(),
      cup: (underPar: boolean) => sfxRef.current?.golfCup(underPar),
    }),
    []
  );

  useEffect(() => {
    if (
      initialGame === 'tetris' ||
      initialGame === 'arcade-breaker' ||
      initialGame === 'golf' ||
      initialGame === 'putt-party' ||
      initialGame === '3d-golf'
    ) {
      setActiveGame(resolveInitialGame(initialGame));
    }
  }, [initialGame]);

  useEffect(() => {
    const audio = new Audio(CALM_BGM_SRC);
    audio.loop = true;
    audio.volume = 0.18;
    audio.preload = 'auto';
    bgmRef.current = audio;

    const unlockSfx = () => {
      if (!mutedRef.current) {
        sfxRef.current?.unlock();
      }
    };
    window.addEventListener('pointerdown', unlockSfx, { capture: true, passive: true });
    window.addEventListener('keydown', unlockSfx, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockSfx, true);
      window.removeEventListener('keydown', unlockSfx, true);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      bgmRef.current = null;
      sfxRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;

    let unlockListenerAttached = false;
    const shouldPlay = !sfxMuted && (activeGame === 'golf' || activeGame === 'arcade-breaker');

    function removeUnlockListeners() {
      if (!unlockListenerAttached) return;
      unlockListenerAttached = false;
      window.removeEventListener('pointerdown', handleGestureUnlock, true);
      window.removeEventListener('keydown', handleGestureUnlock, true);
    }

    function handleGestureUnlock() {
      removeUnlockListeners();
      const target = bgmRef.current;
      const current = activeGameRef.current;
      if (target && !mutedRef.current && (current === 'golf' || current === 'arcade-breaker')) {
        void target.play().catch(() => {});
      }
    }

    if (shouldPlay) {
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!unlockListenerAttached) {
            unlockListenerAttached = true;
            window.addEventListener('pointerdown', handleGestureUnlock, true);
            window.addEventListener('keydown', handleGestureUnlock, true);
          }
        });
      }
    } else {
      audio.pause();
      if (activeGame === 'tetris') {
        try {
          audio.currentTime = 0;
        } catch {
          // ignore seek error before metadata loads
        }
      }
    }

    return () => {
      removeUnlockListeners();
    };
  }, [activeGame, sfxMuted]);

  const selectGame = (nextGame: GameId) => {
    activeGameRef.current = nextGame;
    setActiveGame(nextGame);
    if (!mutedRef.current) {
      sfxRef.current?.unlock();
    }
    const audio = bgmRef.current;
    if (!audio) return;
    if (!mutedRef.current && (nextGame === 'golf' || nextGame === 'arcade-breaker')) {
      audio.muted = false;
      void audio.play().catch(() => {});
    } else {
      audio.pause();
      if (nextGame === 'tetris') {
        try {
          audio.currentTime = 0;
        } catch {
          // ignore seek error before metadata loads
        }
      }
    }
  };

  const toggleMute = () => {
    const next = !sfxMuted;
    setSfxMuted(next);
    mutedRef.current = next;
    if (!next) {
      sfxRef.current?.unlock();
    }
    const audio = bgmRef.current;
    if (audio) {
      if (next) {
        audio.pause();
      } else if (activeGameRef.current === 'golf' || activeGameRef.current === 'arcade-breaker') {
        audio.muted = false;
        void audio.play().catch(() => {});
      }
    }
    try {
      window.localStorage.setItem(SFX_MUTED_KEY, next ? '1' : '0');
    } catch {
      // ignore storage failure
    }
  };

  return (
    <section className="page-wrap games-page">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="games" size={22} />
          </div>
          <div>
            <p className="eyebrow">arcade</p>
            <h1 className="page-title">{t('app.games')}</h1>
            <p className="page-subtitle">
              tetris, arcade breaker, and infinite 3d putt-party mini golf with 10-hole tracks.
            </p>
          </div>
        </div>

        <div className="page-heading-actions">
          <div className="game-switcher" role="tablist" aria-label="choose a game">
            <button
              type="button"
              role="tab"
              aria-selected={activeGame === 'tetris'}
              className={`secondary-button ${activeGame === 'tetris' ? 'active-lime' : ''}`}
              onClick={() => selectGame('tetris')}
            >
              tetris
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeGame === 'arcade-breaker'}
              className={`secondary-button ${activeGame === 'arcade-breaker' ? 'active-lime' : ''}`}
              onClick={() => selectGame('arcade-breaker')}
            >
              arcade breaker
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeGame === 'golf'}
              className={`secondary-button ${activeGame === 'golf' ? 'active-lime' : ''}`}
              onClick={() => selectGame('golf')}
            >
              3d golf
            </button>
          </div>
          <button type="button" className="secondary-button" onClick={toggleMute}>
            sound: {sfxMuted ? 'off' : 'on'}
          </button>
        </div>
      </div>

      {activeGame === 'tetris' ? (
        <TetrisGame key="tetris" sfx={sfxRef.current} />
      ) : activeGame === 'arcade-breaker' ? (
        <ArcadeBreakerGame key="arcade-breaker" sfx={sfxRef.current} />
      ) : (
        <Golf3DGame key="golf" sfx={golfSfx} />
      )}
    </section>
  );
}
