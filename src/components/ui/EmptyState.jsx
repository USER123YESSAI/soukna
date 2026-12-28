export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--surface)] px-6 py-12 text-center">
      <h3 className="text-lg font-semibold text-[var(--fg)] m-0">{title}</h3>
      {description && <p className="mt-2 text-sm text-[var(--fg-muted)] m-0">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
