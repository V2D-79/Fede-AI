export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const strength = Object.values(checks).filter(Boolean).length;

  return {
    isValid: strength >= 4,
    strength,
    checks,
    label:
      strength <= 1 ? 'Very Weak' :
      strength === 2 ? 'Weak' :
      strength === 3 ? 'Fair' :
      strength === 4 ? 'Strong' :
      'Very Strong',
    color:
      strength <= 1 ? 'var(--color-danger)' :
      strength === 2 ? 'var(--color-accent)' :
      strength === 3 ? 'var(--color-warning)' :
      strength === 4 ? 'var(--color-success)' :
      'var(--color-secondary)',
  };
};

export const validatePhone = (phone) => {
  const re = /^[+]?[\d\s()-]{10,15}$/;
  return re.test(phone);
};

export const validateFileType = (file, allowedTypes = ['image/jpeg', 'image/png', 'image/webp']) => {
  return allowedTypes.includes(file.type);
};

export const validateFileSize = (file, maxSizeMB = 10) => {
  return file.size <= maxSizeMB * 1024 * 1024;
};

export const sanitizeInput = (input) => {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
};

export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};
