import { forwardRef } from 'react';
import { ChevronDown, AlertCircle } from 'lucide-react';

/**
 * Menu déroulant universel compatible mode Clair / Sombre
 */
const Select = forwardRef(function Select({
  label,
  error,
  helperText,
  options = [],
  children,
  className = '',
  id,
  disabled = false,
  ...props
}, ref) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const errorId = selectId && error ? `${selectId}-error` : undefined;
  const helperId = selectId && helperText && !error ? `${selectId}-helper` : undefined;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-bold text-[var(--fg-muted)] uppercase tracking-wider mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={errorId || helperId || undefined}
          className={`
            w-full h-11 pl-3.5 pr-10 text-sm bg-[var(--surface)] text-[var(--fg)] appearance-none
            rounded-xl border transition-colors duration-150 outline-none cursor-pointer
            ${error
              ? 'border-[#ff6b4a] focus:border-[#ff6b4a] focus:ring-1 focus:ring-[#ff6b4a]'
              : 'border-[var(--border-color)] hover:border-[var(--border-strong)] focus:border-[var(--fg)] focus:ring-1 focus:ring-[var(--fg)]'
            }
            ${disabled ? 'bg-[var(--surface-alt)] text-[var(--fg-muted)] cursor-not-allowed' : ''}
            ${className}
          `}
          {...props}
        >
          {children
            ? children
            : options.map((opt) => {
                const val = typeof opt === 'object' ? opt.value : opt;
                const lbl = typeof opt === 'object' ? opt.label : opt;
                return (
                  <option key={val} value={val}>
                    {lbl}
                  </option>
                );
              })}
        </select>

        <div className="absolute right-3.5 pointer-events-none text-[var(--fg-muted)]">
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-[#ff6b4a] flex items-center gap-1">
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

export default Select;
