/**
 * AuthService Unit Tests
 */

import { AuthService } from '../../../src/services/AuthService.js';
import { UserRepository } from '../../../src/repositories/UserRepository.js';
import { EdirRepository } from '../../../src/repositories/EdirRepository.js';
import { MemberRepository } from '../../../src/repositories/MemberRepository.js';
import { User } from '../../../src/domain/User.js';
import { Edir } from '../../../src/domain/Edir.js';
import { Member } from '../../../src/domain/Member.js';

// Mock dependencies
jest.mock('../../../src/repositories/UserRepository.js');
jest.mock('../../../src/repositories/EdirRepository.js');
jest.mock('../../../src/repositories/MemberRepository.js');
jest.mock('bcryptjs', () => ({
  __esModule: true,
  default: {
    hash: jest.fn().mockResolvedValue('hashed-password'),
    compare: jest.fn().mockImplementation((plain: string, _hash: string) => {
      return Promise.resolve(plain === 'password123');
    }),
  }
}));
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('test-token'),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<UserRepository>;
  let mockEdirRepository: jest.Mocked<EdirRepository>;
  let mockMemberRepository: jest.Mocked<MemberRepository>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let mockBcrypt: any;

  beforeEach(() => {
    mockUserRepository = new UserRepository() as jest.Mocked<UserRepository>;
    mockEdirRepository = new EdirRepository() as jest.Mocked<EdirRepository>;
    mockMemberRepository = new MemberRepository() as jest.Mocked<MemberRepository>;

    authService = new AuthService(
      mockUserRepository,
      mockEdirRepository,
      mockMemberRepository
    );

    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';

    // Get the mocked bcrypt module for verification
    mockBcrypt = jest.requireMock('bcryptjs');
  });

  describe('register', () => {
    it('should register a new admin user successfully', async () => {
      const email = 'admin@example.com';
      const password = 'password123';
      const edirName = 'Test Edir';
      const location = 'Addis Ababa';
      const contact = '+251911111111';

      mockUserRepository.findByEmail.mockResolvedValue(null);

      const savedEdir = new Edir('edir-id', edirName, location, contact, 100, 'ETB');
      mockEdirRepository.save.mockResolvedValue(savedEdir);

      const savedUser = new User('user-id', email, 'hashed-password', 'ADMIN', 'edir-id');
      savedUser.memberId = 'member-id';
      mockUserRepository.save.mockResolvedValue(savedUser);

      const savedMember = new Member('member-id', 'Admin', 'User', contact, email, 'ACTIVE', 'edir-id', new Date());
      mockMemberRepository.save.mockResolvedValue(savedMember);

      const result = await authService.register(email, password, edirName, location, contact);

      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.token).toBe('test-token');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(mockEdirRepository.save).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalled();
      expect(mockMemberRepository.save).toHaveBeenCalled();
    });

    it('should throw error if user already exists', async () => {
      const email = 'existing@example.com';

      mockUserRepository.findByEmail.mockResolvedValue(
        new User('existing-id', email, 'hashed', 'ADMIN', 'edir-id')
      );

      await expect(
        authService.register(email, 'password', 'Edir Name')
      ).rejects.toThrow('User already exists');
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      const email = 'user@example.com';
      const password = 'password123';
      const user = new User('user-id', email, 'hashed-password', 'ADMIN', 'edir-id');

      mockUserRepository.findByEmail.mockResolvedValue(user);

      const result = await authService.login(email, password);

      expect(result).toBeDefined();
      expect(result.user).toBe(user);
      expect(result.token).toBe('test-token');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(email);
    });

    it('should throw error for invalid email', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login('nonexistent@example.com', 'password')
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for invalid password', async () => {
      const email = 'user@example.com';
      const user = new User('user-id', email, 'hashed-password', 'ADMIN', 'edir-id');

      mockUserRepository.findByEmail.mockResolvedValue(user);

      await expect(
        authService.login(email, 'wrongpassword')
      ).rejects.toThrow('Invalid credentials');
    });
  });
});
