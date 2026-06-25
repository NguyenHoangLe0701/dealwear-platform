/**
 * Formatter utilities — currency, numbers, dates, percentages.
 * Used across admin dashboard and future public pages.
 */

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('vi-VN');

const defaultDateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/**
 * Format number as Vietnamese Dong currency.
 * @param {number} amount
 * @returns {string} e.g. "1.250.000₫"
 */
export const formatCurrency = (amount) => {
  if (amount == null) return '0₫';
  return currencyFormatter.format(amount);
};

/**
 * Format number with dot separators.
 * @param {number} num
 * @returns {string} e.g. "1.250.000"
 */
export const formatNumber = (num) => {
  if (num == null) return '0';
  return numberFormatter.format(num);
};

/**
 * Format percentage.
 * @param {number} value  — e.g. 12.5
 * @param {number} digits — decimal places (default 1)
 * @returns {string} e.g. "12.5%"
 */
export const formatPercent = (value, digits = 1) => {
  if (value == null) return '0%';
  return `${value.toFixed(digits)}%`;
};

/**
 * Format ISO date string to Vietnamese locale.
 * @param {string} dateStr — ISO 8601 string
 * @param {object} opts    — Intl.DateTimeFormat options
 * @returns {string}
 */
export const formatDate = (dateStr, opts = {}) => {
  if (!dateStr) return '—';
  const keys = Object.keys(opts);
  if (keys.length === 0) {
    return defaultDateFormatter.format(new Date(dateStr));
  }
  if (keys.length === 2 && opts.hour === '2-digit' && opts.minute === '2-digit') {
    return dateTimeFormatter.format(new Date(dateStr));
  }
  const defaults = { day: '2-digit', month: '2-digit', year: 'numeric' };
  return Intl.DateTimeFormat('vi-VN', { ...defaults, ...opts }).format(new Date(dateStr));
};

/**
 * Format date with time.
 * @param {string} dateStr
 * @returns {string}
 */
export const formatDateTime = (dateStr) =>
  formatDate(dateStr, { hour: '2-digit', minute: '2-digit' });

/**
 * Shorten large numbers: 1200 → "1.2K", 1500000 → "1.5M"
 * @param {number} num
 * @returns {string}
 */
export const abbreviateNumber = (num) => {
  if (num == null) return '0';
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
};
