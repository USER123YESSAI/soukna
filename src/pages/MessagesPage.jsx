import { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { messageService } from '../services/messageService';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatDate, getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { CheckCheck, Check, Search, MessageSquare, Send } from 'lucide-react';


// ─── Sous-composants ────────────────────────────────────────

function Avatar({ name, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 99, flexShrink: 0,
      background: 'var(--surface-alt)', border: '1px solid var(--border-color)',
      color: 'var(--fg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.38
    }}>
      {name?.[0]?.toUpperCase() ?? '?'}
    </div>
  );
}

function ConversationItem({ conv, isSelected, onClick }) {
  const other = conv.user ?? conv.other_user ?? conv;
  const lastMsg = conv.last_message ?? conv.latest_message;
  const unread = conv.unread_count ?? 0;

  return (
    <button onClick={onClick} style={{
      width: '100%', padding: '12px 14px', textAlign: 'left', border: 'none', cursor: 'pointer',
      background: isSelected ? 'var(--surface-alt)' : 'transparent',
      borderLeft: isSelected ? '3px solid var(--accent-coral)' : '3px solid transparent',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex', alignItems: 'center', gap: 10, transition: 'all .15s', fontFamily: 'inherit'
    }}>
      <div style={{ position: 'relative' }}>
        <Avatar name={other.name} size={40} />
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: -3, right: -3,
            minWidth: 18, height: 18, borderRadius: 99,
            background: 'var(--accent-coral)', color: '#000000', fontSize: 10, fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px',
          }}>{unread > 9 ? '9+' : unread}</span>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
          <span style={{ fontWeight: unread > 0 ? 700 : 600, fontSize: 14, color: 'var(--fg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {other.name ?? `Utilisateur #${other.id}`}
          </span>
          {lastMsg?.created_at && (
            <span style={{ fontSize: 11, color: 'var(--fg-muted)', flexShrink: 0 }}>
              {new Date(lastMsg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
        {lastMsg && (
          <p style={{ margin: 0, fontSize: 12, color: 'var(--fg-muted)', fontWeight: unread > 0 ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {lastMsg.content}
          </p>
        )}
      </div>
    </button>
  );
}

function MessageBubble({ msg, isMine }) {
  return (
    <div style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
      <div style={{
        maxWidth: '72%', padding: '10px 14px', borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
        background: isMine ? 'var(--pill-bg)' : 'var(--surface)',
        color: isMine ? 'var(--pill-fg)' : 'var(--fg)',
        border: isMine ? 'none' : '1px solid var(--border-color)',
      }}>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{msg.content}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginTop: 4 }}>
          <span style={{ fontSize: 11, opacity: .65 }}>
            {msg.created_at ? new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}
          </span>
          {isMine && (
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: .75 }}>
              {msg.read_at ? <CheckCheck size={12} /> : <Check size={12} />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Page principale ─────────────────────────────────────────

function MessagesContent() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialUserId = searchParams.get('user');

  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const pollingRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Charger conversations
  const loadConversations = useCallback(() => {
    messageService.getConversations()
      .then(({ data }) => {
        const convs = data.data ?? data.conversations ?? [];
        setConversations(Array.isArray(convs) ? convs : []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoadingConvs(true);
    messageService.getConversations()
      .then(({ data }) => {
        const convs = data.data ?? data.conversations ?? [];
        setConversations(Array.isArray(convs) ? convs : []);
        // Sélection automatique via ?user=
        if (initialUserId) {
          const found = convs.find(c => String((c.user ?? c.other_user)?.id) === initialUserId);
          if (found) setSelectedUser(found.user ?? found.other_user);
          else setSelectedUser({ id: parseInt(initialUserId), name: `Utilisateur #${initialUserId}` });
        }
      })
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setLoadingConvs(false));
  }, [initialUserId]);

  // Charger messages du fil sélectionné + polling
  useEffect(() => {
    if (!selectedUser?.id) return;
    setLoadingMsgs(true);
    setMessages([]);

    const load = () => {
      messageService.getThread(selectedUser.id)
        .then(({ data }) => {
          const msgs = data.messages ?? data.data ?? [];
          setMessages(Array.isArray(msgs) ? [...msgs].reverse() : []);
          scrollToBottom();
        })
        .catch(() => {});
    };

    load();
    setLoadingMsgs(false);

    // Polling (réduit) pour limiter la charge serveur
    pollingRef.current = setInterval(() => {
      load();
      loadConversations();
    }, 15000);

    return () => clearInterval(pollingRef.current);
  }, [selectedUser?.id, scrollToBottom, loadConversations]);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const handleSelectUser = (convUser) => {
    setSelectedUser(convUser);
    inputRef.current?.focus();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || sending) return;
    const text = newMessage.trim();
    setSending(true);
    setNewMessage('');

    // Optimistic update
    const optimistic = {
      id: `tmp_${Date.now()}`, content: text, sender_id: user?.id,
      is_mine: true, created_at: new Date().toISOString(), read_at: null
    };
    setMessages(prev => [...prev, optimistic]);
    scrollToBottom();

    try {
      await messageService.send({ recipient_id: selectedUser.id, content: text });
      // Rafraîchir après envoi
      const { data } = await messageService.getThread(selectedUser.id);
      setMessages(Array.isArray(data.messages ?? data.data) ? [...(data.messages ?? data.data)].reverse() : []);
      loadConversations();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
      setNewMessage(text);
    } finally {
      setSending(false);
      scrollToBottom();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }
  };

  const filteredConvs = conversations.filter(c => {
    const other = c.user ?? c.other_user ?? c;
    return other.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <h1 style={{ margin: '0 0 20px', fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--fg)' }}>Messagerie</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 0, height: 'calc(100vh - 220px)', minHeight: 500, background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border-color)', overflow: 'hidden' }}>

        {/* ── COLONNE GAUCHE : Conversations ── */}
        <div style={{ borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-alt)' }}>
            <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: 'var(--fg)' }}>
              Conversations {conversations.length > 0 && <span style={{ color: 'var(--fg-muted)', fontWeight: 400 }}>({conversations.length})</span>}
            </p>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)', pointerEvents: 'none' }} />
              <input type="search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Chercher..." style={{
                  width: '100%', padding: '8px 10px 8px 32px', border: '1px solid var(--border-color)',
                  borderRadius: 10, fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                  background: 'var(--surface)', color: 'var(--fg)'
                }} />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingConvs ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}><LoadingSpinner /></div>
            ) : filteredConvs.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--fg-muted)' }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>
                  {searchQuery ? 'Aucun résultat' : 'Aucune conversation'}
                </p>
              </div>
            ) : (
              filteredConvs.map(conv => {
                const other = conv.user ?? conv.other_user ?? conv;
                return (
                  <ConversationItem
                    key={other.id}
                    conv={conv}
                    isSelected={selectedUser?.id === other.id}
                    onClick={() => handleSelectUser(other)}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* ── COLONNE DROITE : Fil de messages ── */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--surface)' }}>
          {!selectedUser ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--fg-muted)' }}>
              <MessageSquare size={40} style={{ opacity: 0.4, marginBottom: 10 }} />
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: 'var(--fg)' }}>Vos messages</h3>
              <p style={{ margin: 0, fontSize: 14, textAlign: 'center', maxWidth: 280, lineHeight: 1.6, color: 'var(--fg-muted)' }}>
                Sélectionnez une conversation à gauche ou démarrez une nouvelle discussion.
              </p>
            </div>
          ) : (
            <>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={selectedUser.name} size={36} />
                <div>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: 'var(--fg)' }}>{selectedUser.name ?? `Utilisateur #${selectedUser.id}`}</p>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--fg-muted)' }}>
                    {conversations.find(c => (c.user ?? c.other_user)?.id === selectedUser.id) ? 'En ligne' : 'Membre'}
                  </p>
                </div>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', background: 'var(--bg)' }}>
                {loadingMsgs ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><LoadingSpinner /></div>
                ) : messages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--fg-muted)' }}>
                    <p style={{ margin: 0, fontSize: 14 }}>Commencez la conversation avec <strong style={{ color: 'var(--fg)' }}>{selectedUser.name}</strong></p>
                  </div>
                ) : (
                  <>
                    {messages.map(msg => (
                      <MessageBubble key={msg.id} msg={msg} isMine={msg.sender?.id === user?.id || msg.sender_id === user?.id || msg.is_mine} />
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-color)', background: 'var(--surface)' }}>
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10 }}>
                  {[
                    'Bonjour, est-ce disponible ?',
                    'Livraison possible à mon quartier ?',
                    'Quels sont les frais de livraison ?',
                    'On peut se retrouver en lieu public ?',
                    'Paiement à la livraison possible ?',
                  ].map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => {
                        setNewMessage(quick);
                        inputRef.current?.focus();
                      }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        border: '1px solid var(--border-color)',
                        background: 'var(--surface-alt)',
                        color: 'var(--fg)',
                        fontSize: 12,
                        fontWeight: 500,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {quick}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSend} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                  <textarea
                    ref={inputRef}
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Écrivez votre message... (Entrée pour envoyer)"
                    rows={1}
                    style={{
                      flex: 1, padding: '10px 14px', border: '1px solid var(--border-color)',
                      borderRadius: 12, fontSize: 14, outline: 'none', fontFamily: 'inherit',
                      resize: 'none', maxHeight: 120, lineHeight: 1.5,
                      background: 'var(--surface-alt)', color: 'var(--fg)',
                      transition: 'border-color .15s', boxSizing: 'border-box'
                    }}
                    onInput={e => {
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                    }}
                  />
                  <button type="submit" disabled={!newMessage.trim() || sending} style={{
                    width: 44, height: 44, borderRadius: 999, border: 'none', cursor: !newMessage.trim() || sending ? 'not-allowed' : 'pointer',
                    background: !newMessage.trim() || sending ? 'var(--surface-alt)' : 'var(--pill-bg)',
                    color: !newMessage.trim() || sending ? 'var(--fg-muted)' : 'var(--pill-fg)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    transition: 'all .15s'
                  }}>
                    {sending
                      ? <div style={{ width: 16, height: 16, borderRadius: 99, border: '2px solid currentColor', borderTopColor: 'transparent', animation: 'spin .6s linear infinite' }} />
                      : <Send size={17} strokeWidth={2.2} />
                    }
                  </button>
                </form>
                <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--fg-muted)' }}>Appuyez sur Entrée pour envoyer · Maj+Entrée pour aller à la ligne</p>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function MessagesPage() {
  return <MessagesContent />;
}
