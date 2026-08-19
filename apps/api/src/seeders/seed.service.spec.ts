import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role';
import { SEED_PASSWORD } from './seed-users';
import { SeedService } from './seed.service';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
}));

describe('SeedService', () => {
  let seedService: SeedService;
  let findOne: jest.Mock;
  let create: jest.Mock;
  let save: jest.Mock;

  beforeEach(async () => {
    findOne = jest.fn();
    create = jest.fn();
    save = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeedService,
        {
          provide: getRepositoryToken(User),
          useValue: { findOne, create, save },
        },
      ],
    }).compile();

    seedService = module.get(SeedService);
    jest.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
  });

  it('creates a user and an admin when they are missing', async () => {
    findOne.mockResolvedValue(null);
    create.mockImplementation((value: Partial<User>) => value);
    save.mockImplementation((value: Partial<User>) => value);

    await seedService.run();

    expect(bcrypt.hash).toHaveBeenCalledWith(SEED_PASSWORD, 10);
    expect(save).toHaveBeenCalledWith({
      email: 'user@example.com',
      passwordHash: 'hashed-password',
      role: UserRole.User,
    });
    expect(save).toHaveBeenCalledWith({
      email: 'admin@example.com',
      passwordHash: 'hashed-password',
      role: UserRole.Admin,
    });
  });

  it('skips accounts that already exist', async () => {
    findOne.mockResolvedValue({ id: 1 });

    await seedService.run();

    expect(save).not.toHaveBeenCalled();
  });
});
