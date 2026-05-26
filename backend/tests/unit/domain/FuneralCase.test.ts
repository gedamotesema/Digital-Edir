/**
 * FuneralCase Domain Entity Unit Tests
 */

import { FuneralCase, CaseStatus } from '../../../src/domain/FuneralCase.js';

describe('FuneralCase Domain Entity', () => {
  describe('constructor', () => {
    it('should create a funeral case with all required fields', () => {
      const incidentDate = new Date('2024-01-15');
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        incidentDate,
        CaseStatus.OPEN,
        0,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      expect(funeralCase.id).toBe('case-id');
      expect(funeralCase.deceasedType).toBe('MEMBER');
      expect(funeralCase.deceasedMemberId).toBe('member-id');
      expect(funeralCase.deceasedDependentId).toBeNull();
      expect(funeralCase.beneficiaryId).toBe('beneficiary-id');
      expect(funeralCase.incidentDate).toEqual(incidentDate);
      expect(funeralCase.status).toBe(CaseStatus.OPEN);
      expect(funeralCase.amountDisbursed).toBe(0);
    });

    it('should handle dependent deceased type', () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'DEPENDENT',
        'member-id',
        'member-id_dep_0',
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      expect(funeralCase.deceasedType).toBe('DEPENDENT');
      expect(funeralCase.deceasedDependentId).toBe('member-id_dep_0');
    });
  });

  describe('disburse', () => {
    it('should add disbursement and update total', () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      funeralCase.disburse(5000, 'Initial disbursement', 'cash');

      expect(funeralCase.amountDisbursed).toBe(5000);
      expect(funeralCase.disbursements).toHaveLength(1);
      expect(funeralCase.disbursements[0].amount).toBe(5000);
      expect(funeralCase.disbursements[0].paymentMethod).toBe('cash');
    });

    it('should accumulate multiple disbursements', () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      funeralCase.disburse(3000, 'First payment', 'cash');
      funeralCase.disburse(2000, 'Second payment', 'bank_transfer');

      expect(funeralCase.amountDisbursed).toBe(5000);
      expect(funeralCase.disbursements).toHaveLength(2);
    });
  });

  describe('close', () => {
    it('should change status to CLOSED', () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      funeralCase.close();

      expect(funeralCase.status).toBe(CaseStatus.CLOSED);
    });
  });

  describe('canDisburse', () => {
    it('should return true for open cases', () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.OPEN,
        0,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      expect(funeralCase.canDisburse()).toBe(true);
    });

    it('should return false for closed cases', () => {
      const funeralCase = new FuneralCase(
        'case-id',
        'MEMBER',
        'member-id',
        null,
        'beneficiary-id',
        new Date(),
        CaseStatus.CLOSED,
        10000,
        'Test description',
        'edir-id',
        null,
        [],
        new Date(),
        new Date()
      );

      expect(funeralCase.canDisburse()).toBe(false);
    });
  });
});
