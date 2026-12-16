import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { messagesApi, resolveImageUrl } from '../../services/api';
import type { ChatMessage, Conversation } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { LoadingState, EmptyState } from '../../components/common/StateViews';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string>(
    searchParams.get('conversation') || '',
  );
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);

  const loadConversations = useCallback(() => {
    messagesApi
      .getConversations()
      .then((list: Conversation[]) => {
        setConversations(list);
        if (!selectedId && list.length > 0) {
          setSelectedId(list[0]._id);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingList(false));
  }, [selectedId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadThread = useCallback((convId: string) => {
    if (!convId) return;
    messagesApi
      .getMessages(convId)
      .then((res) => {
        setActiveConv(res.conversation);
        setMessages(res.messages || []);
      })
      .catch((err) => showToast((err as Error).message, 'error'));
  }, [showToast]);

  useEffect(() => {
    if (selectedId) {
      loadThread(selectedId);
    }
  }, [selectedId, loadThread]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedId) return;
    setSending(true);
    try {
      await messagesApi.send({
        conversationId: selectedId,
        content: draft.trim(),
      });
      setDraft('');
      loadThread(selectedId);
      loadConversations();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout mode="user">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>My Messages</h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        Product-linked conversations with buyers and sellers.
      </p>

      {loadingList ? (
        <LoadingState message="Loading conversations..." />
      ) : conversations.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          description="Click 'Contact Seller' on any product listing to start a conversation."
        />
      ) : (
        <div
          className="card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(220px, 300px) minmax(0, 1fr)',
            minHeight: 460,
            overflow: 'hidden',
          }}
        >
          {/* Conversation List */}
          <div style={{ borderRight: '1px solid var(--border-light)', overflowY: 'auto' }}>
            {conversations.map((conv) => {
              const other = conv.participants.find((p) => p._id !== user?._id);
              const isSelected = conv._id === selectedId;
              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => {
                    setSelectedId(conv._id);
                    setSearchParams({ conversation: conv._id });
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.85rem 1rem',
                    border: 'none',
                    borderBottom: '1px solid var(--border-light)',
                    background: isSelected ? 'var(--bg-tint)' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    {other?.name || 'User'}
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--brand-primary)',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {conv.product?.title}
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--ink-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginTop: '0.2rem',
                    }}
                  >
                    {conv.lastMessage}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Message Thread */}
          <div style={{ display: 'flex', flexDirection: 'column', height: 480 }}>
            {activeConv && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  background: 'var(--bg-subtle)',
                }}
              >
                <img
                  src={resolveImageUrl(activeConv.product?.images?.[0])}
                  alt={activeConv.product?.title}
                  style={{ width: 42, height: 34, objectFit: 'cover', borderRadius: 4 }}
                />
                <div style={{ minWidth: 0 }}>
                  <Link
                    to={`/products/${activeConv.product?._id}`}
                    style={{ fontWeight: 600, fontSize: '0.92rem' }}
                  >
                    {activeConv.product?.title}
                  </Link>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    ${activeConv.product?.price?.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              {messages.map((m) => {
                const mine = m.sender?._id === user?._id;
                return (
                  <div
                    key={m._id}
                    style={{
                      alignSelf: mine ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      background: mine ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                      color: mine ? '#fff' : 'var(--ink-primary)',
                      padding: '0.6rem 0.85rem',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ fontSize: '0.9rem' }}>{m.content}</div>
                    <div
                      style={{
                        fontSize: '0.7rem',
                        opacity: 0.72,
                        marginTop: '0.25rem',
                        textAlign: 'right',
                      }}
                    >
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              style={{
                padding: '0.75rem 1rem',
                borderTop: '1px solid var(--border-light)',
                display: 'flex',
                gap: '0.5rem',
              }}
            >
              <input
                type="text"
                className="form-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
              />
              <button type="submit" className="btn btn-primary" disabled={sending}>
                <Send size={16} /> Send
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
