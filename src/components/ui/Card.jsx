/**
 * Carte de surface standardisée pour le Design System Soukna
 */
export default function Card({
  children,
  className = '',
  hoverable = false,
  padding = true,
  style,
  onClick,
  ...props
}) {
  const interactiveProps = onClick
    ? {
        role: props.role || 'button',
        tabIndex: props.tabIndex ?? 0,
        onKeyDown: (e) => {
          props.onKeyDown?.(e);
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(e);
          }
        },
      }
    : {};

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-none border border-[#cecece]
        ${padding ? 'p-6' : ''}
        ${hoverable ? 'transition-colors duration-200 hover:border-[#080808]' : ''}
        ${onClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1243dd]' : ''}
        ${className}
      `}
      style={style}
      {...props}
      {...interactiveProps}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = '', actions, title, subtitle }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100 ${className}`}>
      <div>
        {title && <h3 className="text-base font-bold text-slate-900">{title}</h3>}
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        {!title && !subtitle && children}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
};

Card.Body = function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>;
};

Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3 ${className}`}>
      {children}
    </div>
  );
};
