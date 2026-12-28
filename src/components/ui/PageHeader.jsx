import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * En-tête de page universel pour tous les espaces (Admin, Vendeur, Acheteur)
 */
export default function PageHeader({
  title,
  subtitle,
  badge,
  backTo,
  backLabel = 'Retour',
  actions,
  className = '',
}) {
  return (
    <div className={`mb-8 pb-5 border-b border-[#080808] ${className}`}>
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#626262] hover:text-[#080808] mb-3 transition-colors no-underline"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl lg:text-[28px] font-bold text-[#080808] tracking-[-0.04em] leading-tight m-0">
              {title}
            </h1>
            {badge && <div>{badge}</div>}
          </div>
          {subtitle && (
            <p className="mt-1.5 text-sm text-[#626262] font-normal m-0">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
