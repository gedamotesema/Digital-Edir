import bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/UserRepository.js';
import { EdirRepository } from '../repositories/EdirRepository.js';
import { MemberRepository } from '../repositories/MemberRepository.js';
import { User, UserRole } from '../domain/User.js';
import { Edir } from '../domain/Edir.js';
import { Member, MemberStatus } from '../domain/Member.js';

export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private edirRepository: EdirRepository,
    private memberRepository: MemberRepository
  ) {}

  async register(email: string, password: string, edirName: string, location?: string, contact?: string): Promise<{ user: User; token: string }> {
    console.log(`[AuthService] Registering new Edir: ${edirName}`);
    const existing = await this.userRepository.findByEmail(email);
    if (existing) throw new Error('User already exists');

    // 1. Create the Edir first
    const edir = new Edir(null, edirName, location, contact, 100, 'ETB');
    const savedEdir = await this.edirRepository.save(edir);

    if (!savedEdir.id) throw new Error('Failed to create Edir');

    // 2. Create the User as the Admin and link to the new Edir
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User(null, email, passwordHash, UserRole.ADMIN, savedEdir.id);
    const savedUser = await this.userRepository.save(user);

    // 3. Create a matching Member record for the Admin for profile completeness
    const adminMember = new Member(
      null,
      'Admin',
      'User',
      contact || '',
      email,
      MemberStatus.ACTIVE,
      savedEdir.id,
      new Date()
    );
    const savedMember = await this.memberRepository.save(adminMember);
    
    // 4. Link Member back to User
    savedUser.memberId = savedMember.id!;
    await this.userRepository.save(savedUser);

    console.log(`[AuthService] Registered admin user ${savedUser.id} and member profile ${savedMember.id} for Edir ${savedEdir.id}`);

    const token = jwt.sign(
      { id: savedUser.id, email: savedUser.email, role: savedUser.role, edirId: savedUser.edirId, memberId: savedUser.memberId },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '30d' }
    );

    return { user: savedUser, token };
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new Error('Invalid credentials');

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) throw new Error('Invalid credentials');

    // Inject edirId into the JWT payload so that the auth middleware can extract it
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, edirId: user.edirId, memberId: user.memberId },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '30d' }
    );

    return { user, token };
  }
}
