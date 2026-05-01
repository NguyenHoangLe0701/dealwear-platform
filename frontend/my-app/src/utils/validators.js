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
  const re = /^(0|\+84)[0-9]{9}$/;
  if (!re.test(phone.replace(/\s/g, '')))
    return 'Số điện thoại không hợp lệ';
  return '';
};
