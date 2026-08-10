import PropTypes from 'prop-types';
import { PackageOpen } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

export default function EmptyState({ title, description, actionText, onAction, lottieSrc }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-48 h-48 mb-6 relative">
        {lottieSrc ? (
          <DotLottieReact
            src={lottieSrc}
            loop
            autoplay
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-surface-800 rounded-full">
            <PackageOpen className="w-20 h-20 text-gray-300 dark:text-surface-600" />
          </div>
        )}
      </div>
      
      <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-3">
        {title || 'Chưa có dữ liệu'}
      </h3>
      
      <p className="text-gray-500 dark:text-surface-400 max-w-sm mx-auto mb-8 leading-relaxed">
        {description || 'Rất tiếc, chúng tôi không tìm thấy kết quả nào phù hợp với yêu cầu của bạn.'}
      </p>

      {actionText && onAction && (
        <button type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-gray-900 hover:bg-gray-700 text-white text-[11px] font-black uppercase tracking-[0.18em] rounded-full transition duration-300 hover:-translate-y-1 shadow-lg shadow-gray-900/20 active:translate-y-0"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  actionText: PropTypes.string,
  onAction: PropTypes.func,
  lottieSrc: PropTypes.string,
};
