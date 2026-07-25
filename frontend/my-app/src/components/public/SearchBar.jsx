/**
 * SearchBar — Animated search input for the public site.
 * Features: expanding animation, clear button, search icon.
 */
import PropTypes from 'prop-types';
import { useState, useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Tìm kiếm sản phẩm...', className = '' }) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  return (
    <div
      className={`relative flex items-center transition duration-300 w-full ${className}`}
    >
      <Search className={`absolute left-4 w-5 h-5 transition-colors duration-300 ${focused ? 'text-brand-500' : 'text-gray-400'}`} />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        aria-label="Tìm kiếm sản phẩm"
        className={`w-full pl-12 pr-10 py-3.5 text-sm rounded-2xl border-2 bg-white dark:bg-surface-900 text-gray-800 dark:text-surface-100 placeholder:text-gray-400 dark:placeholder:text-surface-500 transition duration-300 outline-none ${
          focused
            ? 'border-brand-500 shadow-lg shadow-brand-500/10 bg-white dark:bg-surface-900'
            : 'border-gray-200 dark:border-surface-700 hover:border-gray-300'
        }`}
      />
      {value && (
        <button type="button"
          aria-label="Xóa nội dung tìm kiếm"
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          className="absolute right-4 w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 dark:bg-surface-700 hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};
