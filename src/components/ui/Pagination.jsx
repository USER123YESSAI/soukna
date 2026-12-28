import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.last_page <= 1) return null;

  const { current_page, last_page } = pagination;

  const pages = [];
  const start = Math.max(1, current_page - 2);
  const end = Math.min(last_page, current_page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
      <button
        type="button"
        disabled={current_page <= 1}
        aria-label="Page précédente"
        onClick={() => onPageChange(current_page - 1)}
        className="inline-flex items-center gap-1 rounded-none border border-[#cecece] px-3 py-1.5 text-sm font-medium text-[#080808] disabled:opacity-35 hover:border-[#080808] transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span>Précédent</span>
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          aria-label={`Page ${page}`}
          aria-current={page === current_page ? 'page' : undefined}
          onClick={() => onPageChange(page)}
          className={`rounded-none px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
            page === current_page
              ? 'bg-[#080808] text-white border border-[#080808]'
              : 'border border-[#cecece] text-[#080808] hover:border-[#080808]'
          }`}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={current_page >= last_page}
        aria-label="Page suivante"
        onClick={() => onPageChange(current_page + 1)}
        className="inline-flex items-center gap-1 rounded-none border border-[#cecece] px-3 py-1.5 text-sm font-medium text-[#080808] disabled:opacity-35 hover:border-[#080808] transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <span>Suivant</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

