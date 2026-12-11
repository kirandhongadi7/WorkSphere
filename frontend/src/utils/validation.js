const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.com$/i;

export const isValidEmail = (email) => {
  if (!email) return false;
  return EMAIL_REGEX.test(email.trim());
};
