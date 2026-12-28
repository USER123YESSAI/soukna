import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';


/**
 * Champ de saisie universel avec label, gestion d'erreur et icônes
 */
const Input = forwardRef(function Input({
  label,
  error,
  helperText,
  iconLeft,
  iconRight,
  className = '',
  id,
  type = 'text',
  disabled = false,
  ...props
}, ref) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const errorId = inputId && error ? `${inputId}-error` : undefined;
  const helperId = inputId && helperText && !error ? `${inputId}-helper` : undefined;
  const describedBy = errorId || helperId || undefined;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-bold text-[var(--fg-muted)] uppercase tracking-wider mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {iconLeft && (
          <div className="absolute left-3.5 flex items-center pointer-events-none text-slate-400">
            {iconLeft}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`
            w-full h-11 px-3.5 text-sm bg-[var(--surface)] text-[var(--fg)] placeholder-[var(--fg-muted)]
            rounded-xl border transition-colors duration-150 outline-none
            ${iconLeft ? 'pl-10' : ''}
            ${iconRight ? 'pr-10' : ''}
            ${error
              ? 'border-[#ff6b4a] focus:border-[#ff6b4a] focus:ring-1 focus:ring-[#ff6b4a]'
              : 'border-[var(--border-color)] hover:border-[var(--border-strong)] focus:border-[var(--fg)] focus:ring-1 focus:ring-[var(--fg)]'
            }
            ${disabled ? 'bg-[var(--surface-alt)] text-[var(--fg-muted)] cursor-not-allowed' : ''}
            ${className}
          `}
          {...props}
        />

        {iconRight && (
          <div className="absolute right-3.5 flex items-center pointer-events-none text-slate-400">
            {iconRight}
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1">
          <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      {helperText && !error && (
        <p id={helperId} className="mt-1.5 text-xs text-[var(--fg-muted)]">{helperText}</p>
      )}
    </div>
  );
});

export default Input;
