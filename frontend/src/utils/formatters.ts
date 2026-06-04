/**
 * Format a number as Ethiopian Birr currency
 */
export const formatCurrency = (amount: number): string => {
  if (amount < 0) {
    return `-ETB ${Math.abs(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `ETB ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Format a date to Ethiopian locale string
 */
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Format phone number to Ethiopian format
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remove non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  let digits = cleaned;
  // If starts with 09, remove the 0 and add +251
  if (cleaned.startsWith('09')) {
    digits = '251' + cleaned.slice(1);
  } else if (cleaned.startsWith('9')) {
    digits = '251' + cleaned;
  } else if (cleaned.startsWith('251')) {
    digits = cleaned;
  }
  
  // Format as +251 XX XXX XXXX
  if (digits.length === 12) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  
  return phone;
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number, suffix = '...'): string => {
  if (text.length <= maxLength) return text;
  // For default '...' suffix: contentLength = maxLength - 1 (to get maxLength + 2 total with ...)
  // For custom suffix like '---': preserve the space before suffix
  const contentLength = suffix === '...' ? maxLength - 1 : maxLength;
  const content = text.slice(0, contentLength);
  // Add space before custom suffix if content doesn't end with space
  if (suffix !== '...' && !content.endsWith(' ')) {
    return content + ' ' + suffix;
  }
  return content + suffix;
};
