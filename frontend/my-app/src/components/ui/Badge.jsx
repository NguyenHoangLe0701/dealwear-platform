import PropTypes from 'prop-types';

/**
 * Status Badge component with predefined color variants.
 */
const variants = {
  success: 'bg-success-500/15 text-success-400 border-success-500/25',
  warning: 'bg-warning-500/15 text-warning-400 border-warning-500/25',
  danger:  'bg-danger-500/15 text-danger-400 border-danger-500/25',
  info:    'bg-info-500/15 text-info-400 border-info-500/25',
  default: 'bg-surface-600/30 text-surface-300 border-surface-600/50',
  brand:   'bg-brand-500/15 text-brand-400 border-brand-500/25',
};

/** Map common status strings to visual variants */
const statusMap = {
  active: 'success',
  completed: 'success',
  paid: 'success',
  pending: 'warning',
  processing: 'info',
  scheduled: 'info',
  inactive: 'default',
  cancelled: 'danger',
  suspended: 'danger',
};

export default function Badge({
  children,
  variant,
  status,
  className = '',
  dot = false,
}) {
  const resolvedVariant = variant || statusMap[status] || 'default';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-0.5
        text-xs font-medium rounded-full border whitespace-nowrap flex-shrink-0
        ${variants[resolvedVariant]}
        ${className}
      `}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {children}
    </span>
  );
}

Badge.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.string,
  status: PropTypes.string,
  className: PropTypes.string,
  dot: PropTypes.bool,
};
