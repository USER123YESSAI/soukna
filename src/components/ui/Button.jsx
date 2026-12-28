import { Link } from 'react-router-dom';

/**
 * Bouton universel standardisé pour le Design System Soukna
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  disabled = false,
  loading = false,
  iconLeft,
  iconRight,
  className = '',
  onClick,
  style,
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all duration-150 select-none cursor-pointer text-center no-underline border';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-none',
    md: 'px-5 py-2.5 text-sm gap-2 rounded-none min-h-[42px]',
    lg: 'px-6 py-3 text-base gap-2.5 rounded-none min-h-[48px]',
  };

  const variantStyles = {
    primary: 'bg-[#080808] hover:bg-[#2c2c2b] active:bg-black text-white border-[#080808]',
    secondary: 'bg-white hover:bg-[#f1f1f1] text-[#080808] border-[#cecece] hover:border-[#080808]',
    dark: 'bg-[#080808] hover:bg-[#2c2c2b] active:bg-black text-white border-[#080808]',
    danger: 'bg-[#fff5f4] hover:bg-[#fee4e2] text-[#e12a12] border-[#e12a12]',
    dangerSolid: 'bg-[#e12a12] hover:bg-[#b8200d] text-white border-[#e12a12]',
    outline: 'bg-transparent hover:bg-[#080808] hover:text-white text-[#080808] border-[#080808]',
    ghost: 'bg-transparent hover:bg-[#f1f1f1] text-[#080808] border-transparent',
  };

  const disabledStyles = (disabled || loading) ? 'opacity-50 cursor-not-allowed pointer-events-none' : '';

  const classes = `${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${disabledStyles} ${className}`.trim();

  const content = (
    <>
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {!loading && iconLeft && <span className="shrink-0 flex items-center" aria-hidden="true">{iconLeft}</span>}
      <span>{children}</span>
      {!loading && iconRight && <span className="shrink-0 flex items-center" aria-hidden="true">{iconRight}</span>}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={classes} style={style} {...props}>
        {content}
      </Link>
    );
  }

  if (href && !disabled) {
    return (
      <a href={href} className={classes} style={style} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-disabled={disabled || loading || undefined}
      onClick={onClick}
      className={classes}
      style={style}
      {...props}
    >
      {content}
    </button>
  );
}
