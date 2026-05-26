import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  edirName: z.string().min(1, 'Edir name is required'),
  location: z.string().optional(),
  contact: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Member schemas
export const memberSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  photoUrl: z.string().url().optional(),
  dependents: z.array(z.object({
    name: z.string().min(1, 'Dependent name is required'),
    relation: z.string().min(1, 'Relation is required'),
    age: z.number().optional(),
  })).optional(),
});

export const updateMemberSchema = memberSchema.partial();

// Contribution schemas
export const contributionSchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  amount: z.number().positive('Amount must be positive'),
  month: z.number().int().min(1).max(12, 'Month must be between 1-12'),
  year: z.number().int().min(2000).max(2100, 'Invalid year'),
  paymentMethod: z.enum(['cash', 'bank_transfer', 'mobile_money', 'other']),
  notes: z.string().optional(),
});

// Funeral case schemas
export const funeralCaseSchema = z.object({
  deceasedType: z.enum(['MEMBER', 'DEPENDENT']),
  deceasedMemberId: z.string().min(1, 'Deceased member ID is required'),
  deceasedDependentId: z.string().nullish(),
  beneficiaryId: z.string().min(1, 'Beneficiary ID is required'),
  incidentDate: z.string().min(1, 'Incident date is required'),
  description: z.string().nullish(),
  deathCertificateUrl: z.string().nullish(),
}).refine(
  (data) => {
    if (data.deceasedType === 'DEPENDENT') {
      return !!data.deceasedDependentId;
    }
    return true;
  },
  {
    message: 'Deceased dependent ID is required when type is DEPENDENT',
    path: ['deceasedDependentId'],
  }
);

export const disburseSchema = z.object({
  amount: z.number().positive('Disbursement amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  paymentMethod: z.enum(['cash', 'bank_transfer', 'mobile_money']),
});

// Attendance schemas
export const attendanceSchema = z.object({
  caseId: z.string().min(1, 'Case ID is required'),
  memberId: z.string().min(1, 'Member ID is required'),
  attended: z.boolean(),
  date: z.string().datetime().optional(),
});

// Dependent schema
export const dependentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  dob: z.string().optional(),
  relationship: z.string().min(1, 'Relationship is required'),
  relationshipComment: z.string().optional(),
  phone: z.string().optional(),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => {
    const parsed = val ? parseInt(val, 10) : 10;
    return Math.min(Math.max(parsed, 1), 100); // Clamp between 1-100
  }),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type MemberInput = z.infer<typeof memberSchema>;
export type ContributionInput = z.infer<typeof contributionSchema>;
export type FuneralCaseInput = z.infer<typeof funeralCaseSchema>;
export type DependentInput = z.infer<typeof dependentSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
