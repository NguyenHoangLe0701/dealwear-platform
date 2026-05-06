/**
 * Form validation helpers.
 * Returns error message string or empty string if valid.
 */

export const validateEmail = (email) => {
  if (!email) return 'Email không được để trống';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Email không hợp lệ';
  return '';
};

export const validatePassword = (password) => {
  if (!password) return 'Mật khẩu không được để trống';
  if (password.length < 8) return 'Mật khẩu phải có ít nhất 8 ký tự';
  if (password.length > 40) return 'Mật khẩu không được vượt quá 40 ký tự';
  if (!/[A-Z]/.test(password)) return 'Mật khẩu phải chứa ít nhất một chữ viết hoa';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return 'Mật khẩu phải chứa ít nhất một ký tự đặc biệt';
  return '';
};

export const validateConfirmPassword = (password, confirm) => {
  if (!confirm) return 'Vui lòng xác nhận mật khẩu';
  if (password !== confirm) return 'Mật khẩu xác nhận không khớp';
  return '';
};

export const validateRequired = (value, fieldName = 'Trường này') => {
  if (!value || (typeof value === 'string' && !value.trim()))
    return `${fieldName} không được để trống`;
  return '';
};

export const validatePhone = (phone) => {
  if (!phone) return 'Số điện thoại không được để trống';
  if (!phone.startsWith('0')) return 'Số điện thoại phải bắt đầu bằng số 0';
  const re = /^0\d{9,10}$/;
  if (!re.test(phone.replaceAll(/\s/g, '')))
    return 'Số điện thoại không hợp lệ (phải có 10-11 số)';
  return '';
};
