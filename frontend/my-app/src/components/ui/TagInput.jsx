import { useState } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';

export default function TagInput({
  label,
  value = '',
  onChange,
  placeholder = 'Nhập và gõ phẩy/Enter...',
  className = '',
}) {
  const [inputValue, setInputValue] = useState('');
  
  // value is expected to be a comma-separated string, e.g. "S, M, L"
  const tags = value ? value.split(',').map(t => t.trim()).filter(Boolean) : [];

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = inputValue.trim().replaceAll(',', '');
      if (newTag && !tags.includes(newTag)) {
        const newTags = [...tags, newTag];
        onChange(newTags.join(', '));
      }
      setInputValue('');
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      const newTags = [...tags];
      newTags.pop();
      onChange(newTags.join(', '));
    }
  };

  const removeTag = (indexToRemove) => {
    const newTags = tags.filter((_, idx) => idx !== indexToRemove);
    onChange(newTags.join(', '));
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-sm font-medium text-surface-300">{label}</span>}
      <label 
        className="min-h-[42px] w-full rounded-lg border border-surface-700 bg-surface-800/60 transition duration-200 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/50 flex flex-wrap items-center gap-2 p-1.5 hover:border-surface-600 cursor-text"
      >
        {tags.map((tag) => (
          <span 
            key={tag} 
            className="flex items-center gap-1 bg-surface-700/80 border border-surface-600 text-surface-100 text-xs px-2.5 py-1 rounded-md font-medium"
          >
            {tag}
            <button 
              type="button" 
              aria-label={`Xóa tag ${tag}`}
              onClick={(e) => { e.stopPropagation(); removeTag(tags.indexOf(tag)); }}
              className="text-surface-400 hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (inputValue.trim()) {
              const newTag = inputValue.trim().replaceAll(',', '');
              if (newTag && !tags.includes(newTag)) {
                onChange([...tags, newTag].join(', '));
              }
              setInputValue('');
            }
          }}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[80px] bg-transparent text-sm text-surface-100 placeholder:text-surface-500 focus:outline-none px-1 py-1"
        />
      </label>
    </div>
  );
}

TagInput.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};
