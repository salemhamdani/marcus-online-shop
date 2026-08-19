import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '../database/postgres-error';
import { normalizeEmail } from '../users/normalize-email';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import type { JwtPayload, PublicUser } from './auth.types';

const BCRYPT_ROUNDS = 10;
const INVALID_CREDENTIALS = 'Invalid email or password';

@Injectable()
export class AuthService {
  private dummyHash: string | undefined;

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async signup(dto: AuthCredentialsDto): Promise<PublicUser> {
    const email = normalizeEmail(dto.email);
    const existing = await this.usersRepository.findOne({
      where: { email },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const user = this.usersRepository.create({
      email,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      role: UserRole.User,
    });

    try {
      const saved = await this.usersRepository.save(user);
      return this.toPublicUser(saved);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  async login(dto: AuthCredentialsDto): Promise<PublicUser> {
    const email = normalizeEmail(dto.email);
    const user = await this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();

    const dummyHash = await this.getDummyHash();
    const matches = await bcrypt.compare(dto.password, user?.passwordHash ?? dummyHash);
    if (!user || !matches) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    return this.toPublicUser(user);
  }

  async getMe(userId: number): Promise<PublicUser> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException();
    }

    return this.toPublicUser(user);
  }

  createToken(user: PublicUser): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.signAsync(payload);
  }

  private async getDummyHash(): Promise<string> {
    this.dummyHash ??= await bcrypt.hash('timing-dummy', BCRYPT_ROUNDS);
    return this.dummyHash;
  }

  private toPublicUser(user: User): PublicUser {
    return { id: user.id, email: user.email, role: user.role };
  }
}
