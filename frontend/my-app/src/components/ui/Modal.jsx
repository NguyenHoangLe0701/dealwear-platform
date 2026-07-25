/**
 * Reusable Modal/Dialog component with overlay & animations.
 */
import { useEffect, useEffectEvent } from 'react';
import { X } from 'lucide-react';
import PropTypes from 'prop-types';

const widths = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  footer,
}) {
  const onCloseEvent = useEffectEvent(() => onClose?.());

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => e.key === 'Escape' && onCloseEvent();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop & Click handler */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" aria-hidden="true" />
      <button
        type="button"
        className="absolute inset-0 w-full h-full cursor-default border-none bg-transparent"
        onClick={() => onClose?.()}
        tabIndex={-1}
        aria-label="Close modal"
      />

      <div
        className={`
          relative w-full ${widths[size]}
          bg-surface-900/90 backdrop-blur-2xl 
          border border-surface-700/50 
          rounded-3xl shadow-[0_0_60px_-15px_rgba(0,0,0,0.5)]
          animate-slide-up overflow-hidden
          z-10
        `}
      >
        {/* Subtle top glow */}
        <div className="absolute -top-24 inset-x-0 h-48 bg-linear-to-b from-brand-500/10 to-transparent blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative flex items-center justify-between px-8 py-5 border-b border-surface-700/50">
          <h3 className="text-xl font-bold text-transparent bg-clip-text bg-linear-to-r from-surface-50 to-surface-300">
            {title}
          </h3>
          <button type="button"
            aria-label="Đóng hộp thoại"
            onClick={onClose}
            className="p-2 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700/50 transition duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="relative px-8 py-6 max-h-[75vh] overflow-y-auto scrollbar-hide">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="relative flex items-center justify-end gap-3 px-8 py-5 bg-surface-900/50 border-t border-surface-700/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

Modal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  title: PropTypes.string,
  children: PropTypes.node,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  footer: PropTypes.node,
};
