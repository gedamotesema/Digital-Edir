/**
 * Jest Test Setup
 * Configure test environment and utilities
 */

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// Global test timeout
jest.setTimeout(30000);

// MongoDB Memory Server instance
let mongod: MongoMemoryServer;

/**
 * Connect to in-memory database before tests
 */
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
});

/**
 * Clear all collections between tests
 */
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});

/**
 * Disconnect and stop MongoDB Memory Server after tests
 */
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});

/**
 * Global test utilities
 */
global.testUtils = {
  /**
   * Create a mock user object
   */
  createMockUser: (overrides = {}) => ({
    id: 'test-user-id',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    edirId: 'test-edir-id',
    ...overrides,
  }),

  /**
   * Create a mock member object
   */
  createMockMember: (overrides = {}) => ({
    id: 'test-member-id',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+251911111111',
    edirId: 'test-edir-id',
    joinDate: new Date(),
    status: 'ACTIVE',
    ...overrides,
  }),

  /**
   * Create a mock funeral case object
   */
  createMockFuneralCase: (overrides = {}) => ({
    id: 'test-case-id',
    deceasedType: 'MEMBER',
    deceasedMemberId: 'test-member-id',
    beneficiaryId: 'test-member-id',
    incidentDate: new Date(),
    status: 'OPEN',
    amountDisbursed: 0,
    description: 'Test funeral case',
    edirId: 'test-edir-id',
    ...overrides,
  }),
};
