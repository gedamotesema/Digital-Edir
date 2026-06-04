/**
 * Member Domain Entity Unit Tests
 */

import { Member, MemberStatus } from '../../../src/domain/Member.js';

describe('Member Domain Entity', () => {
  describe('constructor', () => {
    it('should create a member with all required fields', () => {
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'test-edir-id',
        new Date('2024-01-01'),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
      );

      expect(member.id).toBe('test-id');
      expect(member.firstName).toBe('John');
      expect(member.lastName).toBe('Doe');
      expect(member.phone).toBe('+251911111111');
      expect(member.email).toBe('john@example.com');
      expect(member.status).toBe(MemberStatus.ACTIVE);
      expect(member.edirId).toBe('test-edir-id');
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
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'test-edir-id',
        new Date('2024-01-01'),
        undefined,
        undefined,
        undefined,
        dependents,
        new Date(),
        new Date(),
        100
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
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'test-edir-id',
        new Date('2024-01-01'),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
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
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'test-edir-id',
        new Date('2024-01-01'),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
      );

      expect(member.canReceiveAid()).toBe(true);
    });

    it('should return false for inactive members', () => {
      const member = new Member(
        'test-id',
        'John',
        'Doe',
        '+251911111111',
        'john@example.com',
        MemberStatus.INACTIVE,
        'test-edir-id',
        new Date('2024-01-01'),
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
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
        '+251911111111',
        'john@example.com',
        MemberStatus.ACTIVE,
        'test-edir-id',
        joinDate,
        undefined,
        undefined,
        undefined,
        [],
        new Date(),
        new Date(),
        100
      );

      const total = member.calculateTotalContributions();
      expect(total).toBeGreaterThanOrEqual(100);
    });
  });
});
