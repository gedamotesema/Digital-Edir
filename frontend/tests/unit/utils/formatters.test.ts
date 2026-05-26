import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatDate,
  formatPhoneNumber,
  truncateText,
} from '../../../src/utils/formatters';

describe('Formatters', () => {
  describe('formatCurrency', () => {
    it('should format number as ETB currency', () => {
      expect(formatCurrency(1000)).toBe('ETB 1,000.00');
      expect(formatCurrency(50000)).toBe('ETB 50,000.00');
      expect(formatCurrency(0)).toBe('ETB 0.00');
    });

    it('should handle decimal values', () => {
      expect(formatCurrency(1000.5)).toBe('ETB 1,000.50');
      expect(formatCurrency(1000.555)).toBe('ETB 1,000.56');
    });

    it('should handle negative values', () => {
      expect(formatCurrency(-1000)).toBe('-ETB 1,000.00');
    });
  });

  describe('formatDate', () => {
    it('should format date string', () => {
      const date = '2024-01-15T10:30:00Z';
      expect(formatDate(date)).toMatch(/January 15, 2024/);
    });

    it('should format Date object', () => {
      const date = new Date('2024-01-15');
      expect(formatDate(date)).toMatch(/January 15, 2024/);
    });

    it('should return empty string for invalid date', () => {
      expect(formatDate('invalid')).toBe('');
      expect(formatDate('')).toBe('');
    });
  });

  describe('formatPhoneNumber', () => {
    it('should format Ethiopian phone numbers', () => {
      expect(formatPhoneNumber('+251911111111')).toBe('+251 91 111 1111');
      expect(formatPhoneNumber('0911111111')).toBe('+251 91 111 1111');
    });

    it('should handle invalid phone numbers', () => {
      expect(formatPhoneNumber('')).toBe('');
      expect(formatPhoneNumber('123')).toBe('123');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const longText = 'This is a very long text that should be truncated';
      expect(truncateText(longText, 20)).toBe('This is a very long...');
    });

    it('should not truncate short text', () => {
      const shortText = 'Short text';
      expect(truncateText(shortText, 50)).toBe('Short text');
    });

    it('should use custom suffix', () => {
      const text = 'This is a very long text';
      expect(truncateText(text, 10, '---')).toBe('This is a ---');
    });
  });
});
