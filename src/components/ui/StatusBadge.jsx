const MAP = {
  pending:    { label: 'En attente', color: 'var(--status-warning-fg)', bg: 'var(--status-warning-bg)', border: 'var(--status-warning-border)' },
  confirmed:  { label: 'Confirmée',  color: 'var(--fg)', bg: 'var(--surface-alt)', border: 'var(--border-color)' },
  processing: { label: 'En cours',   color: 'var(--fg)', bg: 'var(--surface-alt)', border: 'var(--border-strong)' },
  shipped:    { label: 'Expédiée',   color: 'var(--status-info-fg)', bg: 'var(--status-info-bg)', border: 'var(--status-info-border)' },
  delivered:  { label: 'Livrée',     color: 'var(--status-success-fg)', bg: 'var(--status-success-bg)', border: 'var(--status-success-border)' },
  cancelled:  { label: 'Annulée',    color: 'var(--status-danger-fg)', bg: 'var(--status-danger-bg)', border: 'var(--status-danger-border)' },
  published:  { label: 'Publié',     color: 'var(--status-success-fg)', bg: 'var(--status-success-bg)', border: 'var(--status-success-border)' },
  draft:      { label: 'Brouillon',  color: 'var(--fg-muted)', bg: 'var(--surface-alt)', border: 'var(--border-color)' },
  sold:       { label: 'Vendu',      color: 'var(--pill-fg)', bg: 'var(--pill-bg)', border: 'var(--pill-bg)' },
  inactive:   { label: 'Inactif',    color: 'var(--fg-muted)', bg: 'var(--surface-alt)', border: 'var(--border-color)' },
  active:     { label: 'Actif',      color: 'var(--status-success-fg)', bg: 'var(--status-success-bg)', border: 'var(--status-success-border)' },
  suspended:  { label: 'Suspendu',   color: 'var(--status-danger-fg)', bg: 'var(--status-danger-bg)', border: 'var(--status-danger-border)' },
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
