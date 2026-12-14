import React, { useEffect, useState } from 'react';
import {
  BAN_REASON_OPTIONS,
  type BanReasonCode,
  type BookmarkItem,
  type PageRecord,
  type ReportRecord,
  type RevisionRecord,
  type SuggestionRecord,
  type UserPublic,
} from '../../shared/types';
import { apiFetch } from '../utils/api';
import { useLanguage } from '../utils/i18n';
import { formatJohnDateTime } from '../utils/johnCalendar';
import { FirstRunAdminSetupPanel } from './AccountBookmarksViews';
import { JohnIcon } from './Icons';
import { LatexText } from './Latex';

export interface SuggestModalDraft {
  mode: 'edit' | 'new_page';
  targetPageId: string;
  targetPageTitle: string;
  originalContent: string;
  prefillTitle?: string;
}

export function SuggestModal({
  draft,
  pages,
  user,
  onClose,
  onSubmitted,
  onToast,
}: {
  draft: SuggestModalDraft;
  pages: PageRecord[];
  user: UserPublic | null;
  onClose: () => void;
  onSubmitted: () => void;
  onToast: (msg: string) => void;
}) {
  const [mode, setMode] = useState<'edit' | 'new_page'>(draft.mode);
  const [targetPageId, setTargetPageId] = useState(draft.targetPageId || 'whole-website');
  const [sectionName, setSectionName] = useState('overview');
  const [originalContent, setOriginalContent] = useState(draft.originalContent || '');
  const [proposedTitle, setProposedTitle] = useState(draft.prefillTitle || '');
  const [proposedCategory, setProposedCategory] = useState('general');
  const [proposedContent, setProposedContent] = useState('');
  const [explanation, setExplanation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nonElementPages = pages.filter((p) => !p.isElement);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposedContent.trim()) {
      onToast('enter your proposed content.');
      return;
    }
    if (!explanation.trim()) {
      onToast('enter a short explanation for why this helps.');
      return;
    }
    if (mode === 'new_page' && !proposedTitle.trim()) {
      onToast('enter a title for the proposed page.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/suggestions', {
        method: 'POST',
        body: JSON.stringify({
          type: mode,
          targetPageId: mode === 'new_page' ? 'new-page' : targetPageId,
          sectionName: mode === 'new_page' ? 'new page' : sectionName.trim() || 'overview',
          originalContent: originalContent.trim(),
          proposedTitle: proposedTitle.trim(),
          proposedCategory: proposedCategory.trim(),
          proposedContent: proposedContent.trim(),
          explanation: explanation.trim(),
        }),
      });
      onToast('suggestion submitted for main john to review');
      onSubmitted();
      onClose();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button type="button" className="close-modal" onClick={onClose} aria-label="close">
          ×
        </button>
        <p className="eyebrow">community contribution</p>
        <h2>{mode === 'new_page' ? 'propose a new page' : 'suggest a change'}</h2>
        <p>
          {user
            ? `submitting as ${user.username}. only main john can approve and publish changes.`
            : 'submitting as visitor. sign in if you want updates when main john reviews this suggestion.'}
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            className={`secondary-button ${mode === 'edit' ? 'active-lime' : ''}`}
            onClick={() => setMode('edit')}
          >
            edit existing page
          </button>
          <button
            type="button"
            className={`secondary-button ${mode === 'new_page' ? 'active-lime' : ''}`}
            onClick={() => setMode('new_page')}
          >
            propose new page
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'edit' ? (
            <>
              <div className="field">
                <label className="field-label" htmlFor="suggestTargetPage">
                  page to improve
                </label>
                <select
                  id="suggestTargetPage"
                  className="tool-select"
                  value={targetPageId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setTargetPageId(id);
                    const found = pages.find((p) => p.id === id);
                    if (found) setOriginalContent(found.answer || found.short);
                  }}
                >
                  <option value="whole-website">whole website</option>
                  {nonElementPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="suggestSection">
                  section name (e.g. overview, answer, formula, full article, navigation)
                </label>
                <input
                  id="suggestSection"
                  className="tool-input"
                  value={sectionName}
                  onChange={(e) => setSectionName(e.target.value)}
                  placeholder="overview"
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="suggestOriginal">
                  existing text (optional)
                </label>
                <textarea
                  id="suggestOriginal"
                  className="tool-textarea"
                  rows={2}
                  value={originalContent}
                  onChange={(e) => setOriginalContent(e.target.value)}
                  placeholder="paste or summarize the existing text..."
                />
              </div>
            </>
          ) : (
            <>
              <div className="field">
                <label className="field-label" htmlFor="suggestNewTitle">
                  proposed page title
                </label>
                <input
                  id="suggestNewTitle"
                  className="tool-input"
                  value={proposedTitle}
                  onChange={(e) => setProposedTitle(e.target.value)}
                  placeholder="e.g. quantum tunneling"
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="suggestNewCat">
                  category
                </label>
                <select
                  id="suggestNewCat"
                  className="tool-select"
                  value={proposedCategory}
                  onChange={(e) => setProposedCategory(e.target.value)}
                >
                  <option value="physics">physics</option>
                  <option value="chemistry">chemistry</option>
                  <option value="math">math</option>
                  <option value="logic">logic</option>
                  <option value="general">general</option>
                </select>
              </div>
            </>
          )}

          <div className="field">
            <label className="field-label" htmlFor="suggestProposed">
              {mode === 'new_page' ? 'proposed page content' : 'proposed replacement or addition'}
            </label>
            <textarea
              id="suggestProposed"
              className="tool-textarea"
              rows={4}
              value={proposedContent}
              onChange={(e) => setProposedContent(e.target.value)}
              placeholder="write your proposed text clearly (supports $...$ / $$...$$ latex and \\ce{...} chemistry)..."
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="suggestExplanation">
              explanation
            </label>
            <textarea
              id="suggestExplanation"
              className="tool-textarea"
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="why should main john accept this change?"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              cancel
            </button>
            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? 'sending...' : 'submit suggestion'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboardView({
  user,
  needsAdminSetup = false,
  initialTab,
  onAdminClaimed,
  onPagesUpdated,
  onNavigate,
  onToast,
}: {
  user: UserPublic | null;
  needsAdminSetup?: boolean;
  initialTab?: string;
  onAdminClaimed: (payload: {
    token: string;
    user: UserPublic;
    bookmarks: BookmarkItem[];
    needsAdminSetup?: boolean;
  }) => void;
  onPagesUpdated: () => Promise<void>;
  onNavigate: (page: string, title: string, query?: string) => void;
  onToast: (msg: string) => void;
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'suggestions' | 'revisions' | 'reports'>(
    initialTab === 'revisions' ? 'revisions' : initialTab === 'reports' ? 'reports' : 'suggestions'
  );
  const [suggestions, setSuggestions] = useState<SuggestionRecord[]>([]);
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [sugFilter, setSugFilter] = useState<'pending' | 'all'>('pending');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [banTarget, setBanTarget] = useState<{
    userId: string;
    username: string;
    reportId?: string;
  } | null>(null);
  const [banReasonCode, setBanReasonCode] = useState<BanReasonCode>('cyberbullying');
  const [banCustomReason, setBanCustomReason] = useState('');

  useEffect(() => {
    if (initialTab === 'revisions' || initialTab === 'reports' || initialTab === 'suggestions') {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadAllAdminData = async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [sRes, rRes, repRes, uRes] = await Promise.all([
        apiFetch<{ suggestions: SuggestionRecord[] }>('/api/admin/suggestions'),
        apiFetch<{ revisions: RevisionRecord[] }>('/api/admin/revisions'),
        apiFetch<{ reports: ReportRecord[] }>('/api/admin/reports'),
        apiFetch<{ users: UserPublic[] }>('/api/admin/users'),
      ]);
      setSuggestions(sRes.suggestions);
      setRevisions(rRes.revisions);
      setReports(repRes.reports);
      setUsers(uRes.users);
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  useEffect(() => {
    void loadAllAdminData();
  }, [user?.id, user?.role]);

  if (!user || user.role !== 'admin') {
    return (
      <section className="page-wrap">
        {needsAdminSetup && !user && (
          <FirstRunAdminSetupPanel onSuccess={onAdminClaimed} onToast={onToast} />
        )}
        <div className="no-result">
          administrator access required. only main john can view pending suggestions, revision restores, and moderation controls.
        </div>
      </section>
    );
  }

  const handleAccept = async (s: SuggestionRecord) => {
    try {
      await apiFetch(`/api/admin/suggestions/${s.id}/accept`, {
        method: 'POST',
        body: JSON.stringify({
          reviewNote: reviewNotes[s.id] || '',
        }),
      });
      await Promise.all([loadAllAdminData(), onPagesUpdated()]);
      onToast('suggestion accepted and published');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleDecline = async (s: SuggestionRecord) => {
    try {
      await apiFetch(`/api/admin/suggestions/${s.id}/decline`, {
        method: 'POST',
        body: JSON.stringify({
          reviewNote: reviewNotes[s.id] || '',
        }),
      });
      await loadAllAdminData();
      onToast('suggestion declined');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleRestore = async (rev: RevisionRecord, mode: 'updated' | 'previous') => {
    try {
      await apiFetch(`/api/admin/revisions/${rev.id}/restore`, {
        method: 'POST',
        body: JSON.stringify({ mode }),
      });
      await Promise.all([loadAllAdminData(), onPagesUpdated()]);
      onToast('revision restored cleanly');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleDismissReport = async (repId: string) => {
    try {
      await apiFetch(`/api/admin/reports/${repId}/dismiss`, { method: 'POST' });
      await loadAllAdminData();
      onToast('report dismissed');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleBanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banTarget) return;
    if (banReasonCode === 'other' && !banCustomReason.trim()) {
      onToast('type a custom reason when selecting other.');
      return;
    }
    try {
      await apiFetch(`/api/admin/users/${banTarget.userId}/ban`, {
        method: 'POST',
        body: JSON.stringify({
          reasonCode: banReasonCode,
          customReason: banReasonCode === 'other' ? banCustomReason.trim() : null,
          reportId: banTarget.reportId || null,
        }),
      });
      setBanTarget(null);
      setBanCustomReason('');
      await loadAllAdminData();
      onToast(`banned ${banTarget.username}`);
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleUnban = async (targetUser: UserPublic) => {
    try {
      await apiFetch(`/api/admin/users/${targetUser.id}/unban`, { method: 'POST' });
      await loadAllAdminData();
      onToast(`unbanned ${targetUser.username}`);
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const pendingCount = suggestions.filter((s) => s.status === 'pending').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;
  const visibleSuggestions = suggestions.filter((s) => (sugFilter === 'pending' ? s.status === 'pending' : true));

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="shield" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('app.adminDashboard')}</p>
            <h1 className="page-title">{t('app.adminDashboard')}</h1>
            <p className="page-subtitle">
              review pending suggestions, inspect and restore page revisions, and moderate reported accounts.
            </p>
          </div>
        </div>
      </div>

      <div className="tools-row" style={{ marginBottom: 20, marginTop: 0 }}>
        <button
          type="button"
          className={`secondary-button ${tab === 'suggestions' ? 'active-lime' : ''}`}
          onClick={() => setTab('suggestions')}
        >
          approval inbox ({pendingCount} pending)
        </button>
        <button
          type="button"
          className={`secondary-button ${tab === 'revisions' ? 'active-lime' : ''}`}
          onClick={() => setTab('revisions')}
        >
          revision history ({revisions.length})
        </button>
        <button
          type="button"
          className={`secondary-button ${tab === 'reports' ? 'active-lime' : ''}`}
          onClick={() => setTab('reports')}
        >
          reports and moderation ({openReportsCount} open)
        </button>
      </div>

      {tab === 'suggestions' && (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <button
              type="button"
              className={`secondary-button ${sugFilter === 'pending' ? 'active-lime' : ''}`}
              onClick={() => setSugFilter('pending')}
            >
              pending ({pendingCount})
            </button>
            <button
              type="button"
              className={`secondary-button ${sugFilter === 'all' ? 'active-lime' : ''}`}
              onClick={() => setSugFilter('all')}
            >
              all submissions ({suggestions.length})
            </button>
          </div>

          {visibleSuggestions.length === 0 ? (
            <div className="no-result">
              {sugFilter === 'pending' ? 'no pending suggestions right now.' : 'no suggestions submitted yet.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {visibleSuggestions.map((s) => (
                <div key={s.id} className="panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    <div>
                      <span className={`status-badge status-${s.status}`}>{s.status}</span>
                      <strong style={{ marginLeft: 10, fontSize: 16 }}>
                        {s.type === 'new_page' ? `new page: ${s.proposedTitle}` : `${s.targetPageTitle} (${s.sectionName})`}
                      </strong>
                    </div>
                    <span className="mono-num" style={{ fontSize: 12, color: '#738064' }}>
                      by {s.contributorUsername} · {formatJohnDateTime(s.createdAt)}
                    </span>
                  </div>

                  {s.originalContent && (
                    <div style={{ marginBottom: 10 }}>
                      <div className="field-label">original content</div>
                      <div style={{ padding: 10, borderRadius: 10, background: '#f5f6f0', fontSize: 13, color: '#58624f' }}>
                        <LatexText text={s.originalContent} />
                      </div>
                    </div>
                  )}

                  <div style={{ marginBottom: 10 }}>
                    <div className="field-label">
                      proposed {s.type === 'new_page' ? `content (category: ${s.proposedCategory})` : 'change'}
                    </div>
                    <div style={{ padding: 12, borderRadius: 10, background: '#eff6de', border: '1px solid #d5e5b3', fontSize: 14, color: '#243118', whiteSpace: 'pre-wrap' }}>
                      <LatexText text={s.proposedContent} />
                    </div>
                  </div>

                  <p style={{ fontSize: 13, marginBottom: 12 }}>
                    <strong>explanation:</strong> {s.explanation}
                  </p>

                  {s.status === 'pending' ? (
                    <div>
                      <input
                        className="tool-input"
                        style={{ marginBottom: 10 }}
                        value={reviewNotes[s.id] || ''}
                        onChange={(e) => setReviewNotes((prev) => ({ ...prev, [s.id]: e.target.value }))}
                        placeholder="optional review note for contributor..."
                      />
                      <div className="tools-row" style={{ marginTop: 0 }}>
                        <button type="button" className="primary-button" onClick={() => handleAccept(s)}>
                          accept and publish
                        </button>
                        <button type="button" className="danger-button" onClick={() => handleDecline(s)}>
                          decline
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: 12, color: '#6b775d' }}>
                      reviewed by {s.reviewedByUsername || 'admin'}
                      {s.reviewedAt ? ` on ${formatJohnDateTime(s.reviewedAt)}` : ''}
                      {s.reviewNote ? ` · note: ${s.reviewNote}` : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'revisions' && (
        <div>
          {revisions.length === 0 ? (
            <div className="no-result">no approved page revisions recorded yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {revisions.map((rev) => (
                <div key={rev.id} className="panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <span className="status-badge status-accepted">{rev.actionType}</span>
                      <strong style={{ marginLeft: 10, fontSize: 16 }}>{rev.pageTitle}</strong>
                    </div>
                    <span className="mono-num" style={{ fontSize: 12, color: '#738064' }}>
                      {formatJohnDateTime(rev.createdAt)}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, marginTop: 8 }}>
                    contributor: <strong>{rev.contributorUsername}</strong> · approved by:{' '}
                    <strong>{rev.approvedByUsername}</strong>
                  </p>
                  <details style={{ marginTop: 10 }}>
                    <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#4d6522' }}>
                      inspect previous and updated content
                    </summary>
                    <div className="content-grid" style={{ marginTop: 10 }}>
                      <div style={{ padding: 10, borderRadius: 10, background: '#f5f6f0', fontSize: 12 }}>
                        <strong>previous version</strong>
                        <p style={{ marginTop: 6 }}>
                          {rev.previousSnapshot ? rev.previousSnapshot.short : 'no previous page (new page)'}
                        </p>
                      </div>
                      <div style={{ padding: 10, borderRadius: 10, background: '#eef5df', fontSize: 12 }}>
                        <strong>updated version</strong>
                        <p style={{ marginTop: 6 }}>{rev.updatedSnapshot.short}</p>
                      </div>
                    </div>
                  </details>
                  <div className="tools-row">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => onNavigate('article', rev.pageTitle, rev.pageId)}
                    >
                      open page
                    </button>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => handleRestore(rev, 'updated')}
                    >
                      restore this version
                    </button>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => handleRestore(rev, 'previous')}
                    >
                      {rev.previousSnapshot ? 'revert to previous version' : 'unpublish new page'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h3 style={{ margin: '0 0 10px' }}>reported messages, accounts, and videos</h3>
            {reports.length === 0 ? (
              <div className="no-result">no reports submitted yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {reports.map((rep) => (
                  <div key={rep.id} className="panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <span className={`status-badge ${rep.status === 'open' ? 'status-pending' : rep.status === 'resolved' ? 'status-accepted' : 'status-declined'}`}>
                          {rep.status}
                        </span>
                        <strong style={{ marginLeft: 8 }}>
                          {rep.targetType} report against {rep.reportedUsername}
                        </strong>
                        {rep.reportedUserBanned && (
                          <span style={{ marginLeft: 8, fontSize: 12, color: '#822b23', fontWeight: 700 }}>
                            (currently banned)
                          </span>
                        )}
                      </div>
                      <span className="mono-num" style={{ fontSize: 12, color: '#738064' }}>
                        reported by {rep.reporterUsername} · {formatJohnDateTime(rep.createdAt)}
                      </span>
                    </div>
                    <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: '#f5f6f0', fontSize: 13 }}>
                      <strong>snippet:</strong> {rep.snippet}
                    </div>
                    <p style={{ marginTop: 8, fontSize: 13 }}>
                      <strong>reason:</strong> {rep.reason}
                    </p>
                    {rep.banReasonCode && (
                      <p style={{ marginTop: 4, fontSize: 12, color: '#822b23' }}>
                        ban applied: {rep.banReasonCode}
                        {rep.banCustomReason ? ` (${rep.banCustomReason})` : ''}
                      </p>
                    )}
                    {rep.status === 'open' && (
                      <div className="tools-row">
                        {!rep.reportedUserBanned && (
                          <button
                            type="button"
                            className="danger-button"
                            onClick={() => {
                              setBanTarget({
                                userId: rep.reportedUserId,
                                username: rep.reportedUsername,
                                reportId: rep.id,
                              });
                              setBanReasonCode('cyberbullying');
                              setBanCustomReason('');
                            }}
                          >
                            ban {rep.reportedUsername}
                          </button>
                        )}
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => handleDismissReport(rep.id)}
                        >
                          dismiss report
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 style={{ margin: '0 0 10px' }}>registered accounts ({users.length})</h3>
            <div className="article-list">
              {users.map((u) => (
                <div key={u.id} className="panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong>
                      {u.username} ({u.role})
                    </strong>
                    {u.banned ? (
                      <span className="status-badge status-declined">banned</span>
                    ) : (
                      <span className="status-badge status-accepted">active</span>
                    )}
                  </div>
                  {u.banned && (
                    <p style={{ fontSize: 12, color: '#822b23', marginTop: 6 }}>
                      reason: {u.banReason}
                      {u.banCustomReason ? ` (${u.banCustomReason})` : ''}
                    </p>
                  )}
                  <div className="tools-row">
                    {u.role !== 'admin' && !u.banned && (
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => {
                          setBanTarget({ userId: u.id, username: u.username });
                          setBanReasonCode('freakyness');
                          setBanCustomReason('');
                        }}
                      >
                        ban user
                      </button>
                    )}
                    {u.banned && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => handleUnban(u)}
                      >
                        unban user
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {banTarget && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBanTarget(null);
          }}
        >
          <div className="modal">
            <button type="button" className="close-modal" onClick={() => setBanTarget(null)} aria-label="close">
              ×
            </button>
            <p className="eyebrow">moderation action</p>
            <h2>ban {banTarget.username}</h2>
            <p>select the reason for banning this user account.</p>
            <form onSubmit={handleBanSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="banReasonSelect">
                  ban reason
                </label>
                <select
                  id="banReasonSelect"
                  className="tool-select"
                  value={banReasonCode}
                  onChange={(e) => setBanReasonCode(e.target.value as BanReasonCode)}
                >
                  {BAN_REASON_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {banReasonCode === 'other' && (
                <div className="field">
                  <label className="field-label" htmlFor="banCustomInput">
                    custom reason
                  </label>
                  <input
                    id="banCustomInput"
                    className="tool-input"
                    value={banCustomReason}
                    onChange={(e) => setBanCustomReason(e.target.value)}
                    placeholder="type your custom ban reason..."
                    maxLength={300}
                  />
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setBanTarget(null)}>
                  cancel
                </button>
                <button type="submit" className="danger-button">
                  confirm ban
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
