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
          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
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
            w-full h-11 px-3.5 text-sm bg-white text-[#080808] placeholder-[#626262]
            rounded-none border transition-colors duration-150 outline-none
            ${iconLeft ? 'pl-10' : ''}
            ${iconRight ? 'pr-10' : ''}
            ${error
              ? 'border-[#e12a12] focus:border-[#e12a12] focus:ring-1 focus:ring-[#e12a12]'
              : 'border-[#cecece] hover:border-[#080808] focus:border-[#080808] focus:ring-1 focus:ring-[#080808]'
            }
            ${disabled ? 'bg-[#f1f1f1] text-[#626262] cursor-not-allowed border-[#cecece]' : ''}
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
        <p id={helperId} className="mt-1.5 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
});

export default Input;
