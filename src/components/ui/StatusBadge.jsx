const MAP = {
  pending:    { label: 'En attente', color: '#92400e', bg: '#fef3c7', border: '#fde68a' },
  confirmed:  { label: 'Confirmée',  color: '#080808', bg: '#f1f1f1', border: '#cecece' },
  processing: { label: 'En cours',   color: '#080808', bg: '#f1f1f1', border: '#080808' },
  shipped:    { label: 'Expédiée',   color: '#1e3a8a', bg: '#eff6ff', border: '#bfdbfe' },
  delivered:  { label: 'Livrée',     color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
  cancelled:  { label: 'Annulée',    color: '#b91c1c', bg: '#fff5f4', border: '#fecaca' },
  published:  { label: 'Publié',     color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
  draft:      { label: 'Brouillon',  color: '#626262', bg: '#f5f5f3', border: '#e5e5e2' },
  sold:       { label: 'Vendu',      color: '#ffffff', bg: '#080808', border: '#080808' },
  inactive:   { label: 'Inactif',    color: '#626262', bg: '#f5f5f3', border: '#e5e5e2' },
  active:     { label: 'Actif',      color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
  suspended:  { label: 'Suspendu',   color: '#e12a12', bg: '#fff5f4', border: '#e12a12' },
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
