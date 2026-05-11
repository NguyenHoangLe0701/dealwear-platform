import { useRef, useState, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * OtpInput — A premium 6-digit OTP entry component.
 * Features: Auto-focus next, backspace support, paste support,
 * per-digit color feedback (green = filled, red = error).
 */
export default function OtpInput({ value, onChange, length = 6, error, isSuccess = false }) {
  const [digits, setDigits] = useState(new Array(length).fill(''));
  const [focusedIndex, setFocusedIndex] = useState(null);
  const inputRefs = useRef([]);

  // Sync internal digits with parent value prop
  useEffect(() => {
    if (value?.length === length) {
      setDigits(value.split(''));
    } else if (!value) {
      setDigits(new Array(length).fill(''));
    }
  }, [value, length]);

  const handleChange = (index, val) => {
    if (val && !/^\d$/.test(val)) return;
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);
    onChange(newDigits.join(''));
    if (val && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const data = e.clipboardData.getData('text').trim();
    if (!/^\d+$/.test(data)) return;
    const pasteData = data.slice(0, length).split('');
    const newDigits = [...digits];
    pasteData.forEach((char, i) => { if (i < length) newDigits[i] = char; });
    setDigits(newDigits);
    onChange(newDigits.join(''));
    const lastIdx = Math.min(pasteData.length, length - 1);
    inputRefs.current[lastIdx]?.focus();
  };

  const getInputClassName = (digit, index) => {
    const isFocused = focusedIndex === index;
    const base = 'w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-xl border-2 transition-all duration-200 outline-none';

    if (isSuccess && digit) {
      return `${base} bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]`;
    }
    if (error && digit) {
      return `${base} bg-red-500/15 border-red-500 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.3)] animate-shake`;
    }
    if (error && !digit) {
      return `${base} bg-red-500/10 border-red-500/50 text-surface-100 animate-shake`;
    }
    if (digit) {
      const focused = isFocused ? 'scale-105 border-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.4)]' : 'shadow-[0_0_8px_rgba(16,185,129,0.2)]';
      return `${base} bg-emerald-500/10 border-emerald-500/70 text-emerald-400 ${focused}`;
    }
    if (isFocused) {
      return `${base} bg-surface-800 border-brand-500 text-surface-100 scale-105 shadow-[0_0_12px_rgba(99,102,241,0.3)]`;
    }
    return `${base} bg-surface-800/50 border-surface-700 text-surface-100 hover:border-surface-500`;
  };

  const OTP_FIELDS = ['otp-1', 'otp-2', 'otp-3', 'otp-4', 'otp-5', 'otp-6'];

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex justify-between gap-2 sm:gap-4 w-full max-w-xs mx-auto">
        {digits.map((digit, idx) => (
          <input
            key={OTP_FIELDS[idx]}
            ref={(el) => (inputRefs.current[idx] = el)}
            id={OTP_FIELDS[idx]}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            onFocus={() => setFocusedIndex(idx)}
            onBlur={() => setFocusedIndex(null)}
            className={getInputClassName(digit, idx)}
            aria-label={`Chữ số OTP thứ ${idx + 1}`}
          />
        ))}
      </div>

      {error && (
        <span className="flex items-center gap-1.5 text-xs text-red-400 font-medium">
          <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </span>
      )}

      {isSuccess && !error && (
        <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
          <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Mã OTP hợp lệ!
        </span>
      )}
    </div>
  );
}

OtpInput.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  length: PropTypes.number,
  error: PropTypes.string,
  isSuccess: PropTypes.bool,
};
