import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '../database/postgres-error';
import { normalizeEmail } from '../users/normalize-email';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role';
import { SEED_PASSWORD, SEED_USERS } from './seed-users';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async run(): Promise<void> {
    const passwordHash = await bcrypt.hash(SEED_PASSWORD, BCRYPT_ROUNDS);

    for (const account of SEED_USERS) {
      await this.ensureUser(account.email, account.role, passwordHash);
    }
  }

  private async ensureUser(email: string, role: UserRole, passwordHash: string): Promise<void> {
    const normalizedEmail = normalizeEmail(email);
    const existing = await this.usersRepository.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      await this.ensureRole(existing, role);
      return;
    }

    const user = this.usersRepository.create({
      email: normalizedEmail,
      passwordHash,
      role,
    });

    try {
      await this.usersRepository.save(user);
      this.logger.log(`Created ${normalizedEmail} (${role})`);
    } catch (error) {
      if (!isUniqueViolation(error)) {
        throw error;
      }

      const raced = await this.usersRepository.findOne({ where: { email: normalizedEmail } });
      if (raced) {
        await this.ensureRole(raced, role);
      }
    }
  }

  private async ensureRole(user: User, role: UserRole): Promise<void> {
    if (user.role === role) {
      this.logger.log(`${user.email} already exists`);
      return;
    }

    user.role = role;
    await this.usersRepository.save(user);
    this.logger.log(`Updated ${user.email} role to ${role}`);
  }
}
