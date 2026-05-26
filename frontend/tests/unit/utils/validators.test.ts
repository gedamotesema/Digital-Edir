import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isValidPhone,
  isValidAmount,
  isRequired,
} from '../../../src/utils/validators';

describe('Validators', () => {
  describe('isValidEmail', () => {
    it('should validate correct emails', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co')).toBe(true);
      expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    it('should reject invalid emails', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test@example')).toBe(false);
      expect(isValidEmail('not-an-email')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should validate Ethiopian phone numbers', () => {
      expect(isValidPhone('+251911111111')).toBe(true);
      expect(isValidPhone('+251911111111')).toBe(true);
      expect(isValidPhone('0911111111')).toBe(true);
      expect(isValidPhone('0911111111')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(isValidPhone('')).toBe(false);
      expect(isValidPhone('123')).toBe(false);
      expect(isValidPhone('+1234567890')).toBe(false);
      expect(isValidPhone('abcd')).toBe(false);
    });
  });

  describe('isValidAmount', () => {
    it('should validate positive amounts', () => {
      expect(isValidAmount(100)).toBe(true);
      expect(isValidAmount(0.5)).toBe(true);
      expect(isValidAmount(1000000)).toBe(true);
    });

    it('should reject invalid amounts', () => {
      expect(isValidAmount(0)).toBe(false);
      expect(isValidAmount(-100)).toBe(false);
      expect(isValidAmount(-0.01)).toBe(false);
    });
  });

  describe('isRequired', () => {
    it('should validate non-empty values', () => {
      expect(isRequired('text')).toBe(true);
      expect(isRequired('0')).toBe(true);
      expect(isRequired(0)).toBe(true);
      expect(isRequired(false)).toBe(true);
    });

    it('should reject empty values', () => {
      expect(isRequired('')).toBe(false);
      expect(isRequired(null)).toBe(false);
      expect(isRequired(undefined)).toBe(false);
      expect(isRequired('   ')).toBe(false);
    });
  });
});
