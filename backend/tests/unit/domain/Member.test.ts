/**
 * Member Domain Entity Unit Tests
 */

import { Member } from '../../../src/domain/Member.js';

describe('Member Domain Entity', () => {
  describe('constructor', () => {
    it('should create a member with all required fields', () => {
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'test-edir-id',
        new Date('2024-01-01'),
        'ACTIVE',
        100,
        new Date(),
        new Date()
      );

      expect(member.id).toBe('test-id');
      expect(member.firstName).toBe('John');
      expect(member.lastName).toBe('Doe');
      expect(member.email).toBe('john@example.com');
      expect(member.phone).toBe('+251911111111');
      expect(member.edirId).toBe('test-edir-id');
      expect(member.status).toBe('ACTIVE');
      expect(member.monthlyContribution).toBe(100);
    });

    it('should handle optional dependents array', () => {
      const dependents = [
        { name: 'Spouse', relationship: 'SPOUSE', dob: new Date('1990-01-01') }
      ];

      const member = new Member(
        'test-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'test-edir-id',
        new Date('2024-01-01'),
        'ACTIVE',
        100,
        new Date(),
        new Date(),
        dependents
      );

      expect(member.dependents).toHaveLength(1);
      expect(member.dependents?.[0].name).toBe('Spouse');
    });
  });

  describe('getFullName', () => {
    it('should return full name', () => {
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'test-edir-id',
        new Date('2024-01-01'),
        'ACTIVE',
        100,
        new Date(),
        new Date()
      );

      expect(member.getFullName()).toBe('John Doe');
    });
  });

  describe('canReceiveAid', () => {
    it('should return true for active members', () => {
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'test-edir-id',
        new Date('2024-01-01'),
        'ACTIVE',
        100,
        new Date(),
        new Date()
      );

      expect(member.canReceiveAid()).toBe(true);
    });

    it('should return false for inactive members', () => {
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'test-edir-id',
        new Date('2024-01-01'),
        'INACTIVE',
        100,
        new Date(),
        new Date()
      );

      expect(member.canReceiveAid()).toBe(false);
    });
  });

  describe('calculateTotalContributions', () => {
    it('should calculate total based on months since join', () => {
      const joinDate = new Date('2024-01-01');
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        'john@example.com',
        '+251911111111',
        'test-edir-id',
        joinDate,
        'ACTIVE',
        100,
        new Date(),
        new Date()
      );

      const total = member.calculateTotalContributions();
      expect(total).toBeGreaterThanOrEqual(100);
    });
  });
});
