/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate Ethiopian phone number format
 */
export const isValidPhone = (phone: string): boolean => {
  // Ethiopian phone format: +251 9XX XXX XXX or 09XX XXX XXX
  const phoneRegex = /^(\+251|0)?9\d{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Validate amount (positive number)
 */
export const isValidAmount = (amount: number): boolean => {
  return typeof amount === 'number' && amount > 0 && !isNaN(amount);
};

/**
 * Check if a field has a value (not empty)
 */
export const isRequired = (value: string | number | undefined | null): boolean => {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};
