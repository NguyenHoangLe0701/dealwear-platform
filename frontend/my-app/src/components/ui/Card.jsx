/**
 * Reusable Card with subtle elevation and professional styling.
 */
export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'p-5',
  ...props
}) {
  return (
    <div
      className={`
        bg-surface-800/60 backdrop-blur-sm border border-surface-700/40
        rounded-2xl ${padding}
        shadow-[0_1px_3px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.08)]
        ${hover ? 'hover:border-surface-600/60 hover:bg-surface-800/80 hover:shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-300 cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
