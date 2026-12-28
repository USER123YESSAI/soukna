const MAP = {
  pending:    { label: 'En attente', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.35)' },
  confirmed:  { label: 'Confirmée',  color: 'var(--fg)', bg: 'var(--surface-alt)', border: 'var(--border-color)' },
  processing: { label: 'En cours',   color: 'var(--fg)', bg: 'var(--surface-alt)', border: 'var(--border-strong)' },
  shipped:    { label: 'Expédiée',   color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.14)', border: 'rgba(96, 165, 250, 0.35)' },
  delivered:  { label: 'Livrée',     color: '#34d399', bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.35)' },
  cancelled:  { label: 'Annulée',    color: '#ff6b4a', bg: 'rgba(255, 107, 74, 0.14)', border: 'rgba(255, 107, 74, 0.35)' },
  published:  { label: 'Publié',     color: '#34d399', bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.35)' },
  draft:      { label: 'Brouillon',  color: 'var(--fg-muted)', bg: 'var(--surface-alt)', border: 'var(--border-color)' },
  sold:       { label: 'Vendu',      color: 'var(--pill-fg)', bg: 'var(--pill-bg)', border: 'var(--pill-bg)' },
  inactive:   { label: 'Inactif',    color: 'var(--fg-muted)', bg: 'var(--surface-alt)', border: 'var(--border-color)' },
  active:     { label: 'Actif',      color: '#34d399', bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.35)' },
  suspended:  { label: 'Suspendu',   color: '#ff6b4a', bg: 'rgba(255, 107, 74, 0.14)', border: 'rgba(255, 107, 74, 0.35)' },
};

export default function StatusBadge({ status }) {
  const s = MAP[status] ?? { label: status, color: '#626262', bg: '#f5f5f3', border: '#e5e5e2' };
  return (
    <span
      style={{
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 10.5,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: s.color,
        background: s.bg,
        border: `1px solid ${s.border}`,
        display: 'inline-block',
        lineHeight: 1.3,
        whiteSpace: 'nowrap',
      }}
    >
      {s.label}
    </span>
  );
}
