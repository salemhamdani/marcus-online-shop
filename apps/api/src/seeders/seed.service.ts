import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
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
    const existing = await this.usersRepository.findOne({ where: { email } });
    if (existing) {
      this.logger.log(`${email} already exists`);
      return;
    }

    const user = this.usersRepository.create({ email, passwordHash, role });
    await this.usersRepository.save(user);
    this.logger.log(`Created ${email} (${role})`);
  }
}
