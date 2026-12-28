import { useEffect, useRef, useState, useCallback } from 'react';
import { messageService } from '../../services/messageService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';
import toast from 'react-hot-toast';
import { CheckCheck, Check, MessageSquare, Send } from 'lucide-react';


/* ── Avatar ───────────────────────────────────────────────── */
function Avatar({ name, size = 28, color = '#6366f1' }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 99, flexShrink: 0,
      background: `linear-gradient(135deg, ${color}, #8b5cf6)`,
      color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.38
    }}>
      {name?.[0]?.toUpperCase() ?? '?'}
    </div>
  );
}

/* ── Bulle de message ─────────────────────────────────────── */
function Bubble({ msg, isMine }) {
  return (
    <div style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', marginBottom: 6 }}>
      <div style={{
        maxWidth: '78%', padding: '8px 12px',
        borderRadius: isMine ? '14px 14px 3px 14px' : '14px 14px 14px 3px',
        background: isMine ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'white',
        color: isMine ? 'white' : '#0f172a',
        border: isMine ? 'none' : '1px solid var(--border)',
        fontSize: 13, lineHeight: 1.5,
      }}>
        <p style={{ margin: 0 }}>{msg.content}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, marginTop: 3 }}>
          <span style={{ fontSize: 10, opacity: .65, color: isMine ? 'white' : '#94a3b8' }}>
            {msg.created_at
              ? new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
              : ''}
          </span>
          {isMine && (
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: .75, color: 'white' }}>
              {msg.read_at || msg.is_read ? <CheckCheck size={12} /> : <Check size={12} />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Composant InlineChat ─────────────────────────────────── */
export default function InlineChat({
  recipientId,
  recipientName,
  title,
  maxHeight = 360,
  accentColor = '#6366f1',
}) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const pollingRef = useRef(null);

  const scrollBottom = useCallback(() => {
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, []);

  /* Charger le thread */
  const loadThread = useCallback(() => {
    if (!recipientId) return;
    messageService.getThread(recipientId)
      .then(({ data }) => {
        const msgs = data.messages ?? data.data ?? [];
        setMessages(Array.isArray(msgs) ? [...msgs].reverse() : []);
        scrollBottom();
      })
      .catch(() => {});
  }, [recipientId, scrollBottom]);

  /* Chargement initial + polling 5s */
  useEffect(() => {
    if (!recipientId) return;
    setLoading(true);
    messageService.getThread(recipientId)
      .then(({ data }) => {
        const msgs = data.messages ?? data.data ?? [];
        setMessages(Array.isArray(msgs) ? [...msgs].reverse() : []);
        scrollBottom();
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    pollingRef.current = setInterval(loadThread, 5000);
    return () => clearInterval(pollingRef.current);
  }, [recipientId, loadThread, scrollBottom]);

  /* Envoi */
  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !recipientId || sending) return;
    const content = text.trim();
    setSending(true);
    setText('');

    // Optimistic update
    const tmp = {
      id: `tmp_${Date.now()}`,
      content,
      sender_id: user?.id,
      is_mine: true,
      created_at: new Date().toISOString(),
      read_at: null,
    };
    setMessages(prev => [...prev, tmp]);
    scrollBottom();

    try {
      await messageService.send({ recipient_id: recipientId, content });
      // Rafraîchir le thread
      const { data } = await messageService.getThread(recipientId);
      setMessages(Array.isArray(data.messages ?? data.data) ? [...(data.messages ?? data.data)].reverse() : []);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setMessages(prev => prev.filter(m => m.id !== tmp.id));
      setText(content);
    } finally {
      setSending(false);
      scrollBottom();
    }
  };

  if (!recipientId) return null;

  return (
    <div style={{
      background: 'var(--surface)', borderRadius: 16,
      border: '1px solid var(--border-color)',
      overflow: 'hidden', boxShadow: 'var(--shadow-sm)',
    }}>
      {/* Header */}
      <div style={{
        padding: '10px 14px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface-alt)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <Avatar name={recipientName} size={28} color={accentColor} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: 'var(--fg)' }}>
            {title || `Conversation avec ${recipientName ?? 'Utilisateur'}`}
          </p>
        </div>
      </div>

      {/* Zone messages */}
      <div style={{
        height: maxHeight, overflowY: 'auto', padding: '10px 12px',
        background: 'var(--surface-alt)',
      }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
            <LoadingSpinner size="sm" />
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--fg-muted)' }}>
            <div style={{ width: 44, height: 44, borderRadius: 99, background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', color: 'var(--fg-muted)' }}>
              <MessageSquare size={20} />
            </div>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 500 }}>
              Démarrez la conversation avec <strong>{recipientName}</strong>
            </p>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <Bubble
                key={msg.id}
                msg={msg}
                isMine={msg.sender?.id === user?.id || msg.sender_id === user?.id || msg.is_mine}
              />
            ))}
            <div ref={endRef} />
          </>
        )}
      </div>

      {/* Zone saisie + messages rapides négociation livraison */}
      <div style={{
        padding: '8px 10px',
        borderTop: '1px solid var(--border-color)',
        background: 'var(--surface)',
      }}>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
          {[
            'Disponible ?',
            'Livraison à mon quartier ?',
            'Frais de livraison ?',
            'Point de rencontre ?',
          ].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => {
                setText(quick);
                inputRef.current?.focus();
              }}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid var(--border-color)',
                background: 'var(--surface-alt)',
                color: 'var(--fg)',
                fontSize: 11,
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

        <form onSubmit={handleSend} style={{ display: 'flex', gap: 6 }}>
          <input
            ref={inputRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }
            }}
            placeholder="Négocier le prix ou la livraison..."
            style={{
              flex: 1, padding: '8px 12px',
              border: '1px solid var(--border-color)',
              borderRadius: 999, fontSize: 13,
              background: 'var(--surface-alt)', color: 'var(--fg)',
              outline: 'none', fontFamily: 'inherit',
            }}
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            aria-label="Envoyer"
            style={{
              width: 36, height: 36, borderRadius: 999,
              border: 'none',
              cursor: !text.trim() || sending ? 'not-allowed' : 'pointer',
              background: !text.trim() || sending ? 'var(--surface-alt)' : 'var(--pill-bg)',
              color: !text.trim() || sending ? 'var(--fg-muted)' : 'var(--pill-fg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, transition: 'all .15s',
            }}
          >
            {sending
              ? <div style={{
                  width: 14, height: 14, borderRadius: 99,
                  border: '2px solid currentColor', borderTopColor: 'transparent',
                  animation: 'spin .6s linear infinite',
                }} />
              : <Send size={14} strokeWidth={2.2} />
            }
          </button>
        </form>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
