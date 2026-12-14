import React, { useEffect, useState } from 'react';
import type { ConversationSummary, MailMessage, UserPublic } from '../../shared/types';
import { apiFetch } from '../utils/api';
import { useLanguage } from '../utils/i18n';
import { formatJohnDateTime } from '../utils/johnCalendar';
import { JohnIcon } from './Icons';

interface LookupUser {
  id: string;
  username: string;
}

export function JohnnoMailView({
  user,
  initialConversationId,
  onOpenAuth,
  onUnreadChange,
  onToast,
}: {
  user: UserPublic | null;
  initialConversationId?: string;
  onOpenAuth: () => void;
  onUnreadChange: () => void;
  onToast: (msg: string) => void;
}) {
  const { t } = useLanguage();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>(initialConversationId || '');
  const [messages, setMessages] = useState<MailMessage[]>([]);
  const [boxFilter, setBoxFilter] = useState<'all' | 'inbox' | 'sent'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [foundUsers, setFoundUsers] = useState<LookupUser[]>([]);
  const [composer, setComposer] = useState('');
  const [sending, setSending] = useState(false);

  const [reportTarget, setReportTarget] = useState<{
    targetType: 'message' | 'account';
    reportedUserId: string;
    reportedUsername: string;
    messageId?: string;
    preview?: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadConversations = async () => {
    if (!user || user.banned) return;
    try {
      const data = await apiFetch<{ conversations: ConversationSummary[] }>('/api/mail/conversations');
      setConversations(data.conversations);
      if (!selectedId && data.conversations.length > 0) {
        setSelectedId(initialConversationId || data.conversations[0].id);
      }
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const loadMessages = async (convId: string) => {
    if (!user || user.banned || !convId) {
      setMessages([]);
      return;
    }
    try {
      const data = await apiFetch<{ messages: MailMessage[] }>(`/api/mail/conversations/${convId}/messages`);
      setMessages(data.messages);
      onUnreadChange();
      // Refresh summary unread counts cleanly
      const convData = await apiFetch<{ conversations: ConversationSummary[] }>('/api/mail/conversations');
      setConversations(convData.conversations);
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  useEffect(() => {
    if (initialConversationId) {
      setSelectedId(initialConversationId);
    }
  }, [initialConversationId]);

  useEffect(() => {
    void loadConversations();
  }, [user?.id, user?.banned]);

  useEffect(() => {
    if (selectedId) {
      void loadMessages(selectedId);
    }
  }, [selectedId, user?.id]);

  useEffect(() => {
    if (!user || user.banned) return;
    const timer = setTimeout(async () => {
      try {
        const data = await apiFetch<{ users: LookupUser[] }>(
          `/api/mail/users?q=${encodeURIComponent(userSearch.trim())}`
        );
        setFoundUsers(data.users);
      } catch {
        // ignore search failure
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [userSearch, user?.id, user?.banned]);

  if (!user) {
    return (
      <section className="page-wrap">
        <div className="page-heading">
          <div className="page-heading-main">
            <div className="page-icon">
              <JohnIcon name="mail" size={22} />
            </div>
            <div>
              <p className="eyebrow">other apps · messaging</p>
              <h1 className="page-title">johnno mail</h1>
              <p className="page-subtitle">
                private messaging between registered john browser users.
              </p>
            </div>
          </div>
        </div>
        <div className="no-result">
          <p style={{ marginBottom: 14 }}>
            sign in or create an account to find other johns, read your inbox, and send private messages.
          </p>
          <button type="button" className="primary-button" onClick={onOpenAuth}>
            sign in or register
          </button>
        </div>
      </section>
    );
  }

  if (user.banned) {
    return (
      <section className="page-wrap">
        <div className="no-result">
          johnno mail is disabled while this account is banned. check your account page for details.
        </div>
      </section>
    );
  }

  const startConversation = async (targetUsername: string) => {
    try {
      const data = await apiFetch<{ conversation: ConversationSummary }>('/api/mail/conversations', {
        method: 'POST',
        body: JSON.stringify({ targetUsername }),
      });
      if (data.conversation) {
        await loadConversations();
        setSelectedId(data.conversation.id);
        setUserSearch('');
      }
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !composer.trim()) return;
    setSending(true);
    try {
      const data = await apiFetch<{ messages: MailMessage[] }>(
        `/api/mail/conversations/${selectedId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ body: composer.trim() }),
        }
      );
      setMessages(data.messages);
      setComposer('');
      await loadConversations();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === selectedId) || null;

  const filteredConvs = conversations.filter((c) => {
    if (boxFilter === 'inbox') return c.lastSenderId && c.lastSenderId !== user.id;
    if (boxFilter === 'sent') return c.lastSenderId === user.id;
    return true;
  });

  const handleToggleBlock = async (conv: ConversationSummary) => {
    try {
      if (conv.isBlockedByMe) {
        await apiFetch(`/api/mail/block/${conv.otherUserId}`, { method: 'DELETE' });
        onToast(`unblocked ${conv.otherUsername}`);
      } else {
        await apiFetch('/api/mail/block', {
          method: 'POST',
          body: JSON.stringify({ userId: conv.otherUserId }),
        });
        onToast(`blocked ${conv.otherUsername}`);
      }
      await loadConversations();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget || !reportReason.trim()) {
      onToast('enter a reason for your report.');
      return;
    }
    try {
      await apiFetch('/api/mail/report', {
        method: 'POST',
        body: JSON.stringify({
          targetType: reportTarget.targetType,
          reportedUserId: reportTarget.reportedUserId,
          messageId: reportTarget.messageId,
          reason: reportReason.trim(),
        }),
      });
      setReportTarget(null);
      setReportReason('');
      onToast('report submitted to main john');
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="mail" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('app.johnnoMail')}</p>
            <h1 className="page-title">{t('app.johnnoMail')}</h1>
            <p className="page-subtitle">
              private conversations between registered john browser users.
            </p>
          </div>
        </div>
      </div>

      <div className="mail-shell">
        <aside className="mail-sidebar">
          <div>
            <label className="field-label" htmlFor="mailUserSearch">
              find a user by username
            </label>
            <input
              id="mailUserSearch"
              className="tool-input"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="search username..."
            />
            {userSearch.trim() !== '' && (
              <div
                style={{
                  marginTop: 6,
                  border: '1px solid #d8e2c7',
                  borderRadius: 10,
                  background: '#fafcf6',
                  maxHeight: 160,
                  overflowY: 'auto',
                }}
              >
                {foundUsers.length === 0 ? (
                  <div style={{ padding: 10, fontSize: 12, color: '#6b775f' }}>no matching users</div>
                ) : (
                  foundUsers.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => startConversation(u.username)}
                      style={{
                        width: '100%',
                        border: 0,
                        borderBottom: '1px solid #ecf1e2',
                        background: 'transparent',
                        textAlign: 'left',
                        padding: '8px 10px',
                        cursor: 'pointer',
                        fontSize: 13,
                        fontWeight: 650,
                      }}
                    >
                      message {u.username}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {(['all', 'inbox', 'sent'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`secondary-button ${boxFilter === tab ? 'active-lime' : ''}`}
                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                onClick={() => setBoxFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', flex: 1 }}>
            {filteredConvs.length === 0 ? (
              <div style={{ padding: 14, color: '#6b775f', fontSize: 13 }}>
                no conversations here yet. search a username above to start messaging.
              </div>
            ) : (
              filteredConvs.map((c) => {
                const active = c.id === selectedId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    style={{
                      textAlign: 'left',
                      border: `1px solid ${active ? '#8cb231' : '#dfe7d2'}`,
                      background: active ? '#e9f6c3' : '#f9fbf4',
                      borderRadius: 12,
                      padding: '10px 12px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: 14, color: '#20271d' }}>{c.otherUsername}</strong>
                      {c.unreadCount > 0 && (
                        <span
                          className="mono-num"
                          style={{
                            background: 'var(--lime)',
                            color: '#17200f',
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '1px 7px',
                            borderRadius: 8,
                          }}
                        >
                          {c.unreadCount} unread
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: '#616d57', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.lastMessageBody || 'no messages yet'}
                    </div>
                    <div className="mono-num" style={{ fontSize: 10, color: '#7f8b70', marginTop: 3 }}>
                      {formatJohnDateTime(c.lastMessageAt)}
                      {c.isBlockedByMe ? ' · blocked' : ''}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <div className="mail-thread">
          {!activeConv ? (
            <div style={{ padding: 28, color: '#68745c', fontSize: 14 }}>
              select a conversation or search for a registered username to begin.
            </div>
          ) : (
            <>
              <div className="mail-thread-header">
                <div>
                  <strong style={{ fontSize: 17 }}>{activeConv.otherUsername}</strong>
                  <div style={{ fontSize: 12, color: '#6f7b62' }}>
                    conversation between {user.username} and {activeConv.otherUsername}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleToggleBlock(activeConv)}
                  >
                    {activeConv.isBlockedByMe ? 'unblock user' : 'block user'}
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() =>
                      setReportTarget({
                        targetType: 'account',
                        reportedUserId: activeConv.otherUserId,
                        reportedUsername: activeConv.otherUsername,
                      })
                    }
                  >
                    report account
                  </button>
                </div>
              </div>

              <div className="mail-messages">
                {messages.length === 0 ? (
                  <div style={{ color: '#717d65', fontSize: 13 }}>
                    no messages yet. say hello below.
                  </div>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === user.id;
                    return (
                      <div key={m.id} className={`mail-bubble ${mine ? 'mine' : ''}`}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 750, color: '#536434' }}>
                            {m.senderUsername} → {m.recipientUsername}
                          </span>
                          <span className="mono-num" style={{ fontSize: 10, color: '#788469' }}>
                            {formatJohnDateTime(m.createdAt)}
                            {mine && m.readByRecipient ? ' · read' : ''}
                          </span>
                        </div>
                        <div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{m.body}</div>
                        {!mine && (
                          <div style={{ marginTop: 4, textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() =>
                                setReportTarget({
                                  targetType: 'message',
                                  reportedUserId: m.senderId,
                                  reportedUsername: m.senderUsername,
                                  messageId: m.id,
                                  preview: m.body,
                                })
                              }
                              style={{
                                border: 0,
                                background: 'transparent',
                                color: '#822b23',
                                fontSize: 11,
                                cursor: 'pointer',
                                padding: 0,
                              }}
                            >
                              report message
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {activeConv.isBlockedByMe || activeConv.hasBlockedMe ? (
                <div style={{ padding: 14, borderTop: '1px solid #e3ead5', fontSize: 13, color: '#822b23' }}>
                  {activeConv.isBlockedByMe
                    ? `you blocked ${activeConv.otherUsername}. unblock to send messages.`
                    : `messaging is unavailable with ${activeConv.otherUsername}.`}
                </div>
              ) : (
                <form className="mail-composer" onSubmit={handleSend}>
                  <input
                    className="tool-input"
                    value={composer}
                    onChange={(e) => setComposer(e.target.value)}
                    placeholder={`write a message to ${activeConv.otherUsername}...`}
                    maxLength={4000}
                  />
                  <button type="submit" className="primary-button" disabled={sending || !composer.trim()}>
                    {sending ? 'sending...' : 'send'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      {reportTarget && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReportTarget(null);
          }}
        >
          <div className="modal">
            <button
              type="button"
              className="close-modal"
              onClick={() => setReportTarget(null)}
              aria-label="close"
            >
              ×
            </button>
            <p className="eyebrow">johnno mail safety</p>
            <h2>report {reportTarget.targetType}</h2>
            <p>
              reporting {reportTarget.reportedUsername} to main john.
              {reportTarget.preview ? ` message: "${reportTarget.preview.slice(0, 120)}"` : ''}
            </p>
            <form onSubmit={submitReport}>
              <div className="field">
                <label className="field-label" htmlFor="mailReportReason">
                  reason
                </label>
                <textarea
                  id="mailReportReason"
                  className="tool-textarea"
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="explain what happened..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setReportTarget(null)}>
                  cancel
                </button>
                <button type="submit" className="danger-button">
                  send report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
