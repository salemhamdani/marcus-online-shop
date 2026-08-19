import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { QueryFailedError } from 'typeorm';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role';
import { AuthService } from './auth.service';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let findOne: jest.Mock;
  let create: jest.Mock;
  let save: jest.Mock;
  let getOne: jest.Mock;
  let where: jest.Mock;
  let signAsync: jest.Mock;

  beforeEach(async () => {
    findOne = jest.fn();
    create = jest.fn();
    save = jest.fn();
    getOne = jest.fn();
    where = jest.fn().mockReturnThis();
    signAsync = jest.fn().mockResolvedValue('jwt-token');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: { signAsync },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne,
            create,
            save,
            createQueryBuilder: jest.fn().mockReturnValue({
              addSelect: jest.fn().mockReturnThis(),
              where,
              getOne,
            }),
          },
        },
      ],
    }).compile();

    authService = module.get(AuthService);
    jest.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
    jest.mocked(bcrypt.compare).mockResolvedValue(true as never);
  });

  describe('signup', () => {
    it('creates a user with a hashed password and normalized email', async () => {
      findOne.mockResolvedValue(null);
      create.mockImplementation((value: Partial<User>) => value);
      save.mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        passwordHash: 'hashed-password',
        role: UserRole.User,
      });

      await expect(
        authService.signup({ email: '  User@Example.COM ', password: 'password1' }),
      ).resolves.toEqual({ id: 1, email: 'user@example.com', role: UserRole.User });

      expect(bcrypt.hash).toHaveBeenCalledWith('password1', 10);
      expect(findOne).toHaveBeenCalledWith({ where: { email: 'user@example.com' } });
      expect(save).toHaveBeenCalledWith({
        email: 'user@example.com',
        passwordHash: 'hashed-password',
        role: UserRole.User,
      });
    });

    it('rejects a duplicate email', async () => {
      findOne.mockResolvedValue({ id: 1, email: 'user@example.com' });

      await expect(
        authService.signup({ email: 'user@example.com', password: 'password1' }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(save).not.toHaveBeenCalled();
    });

    it('rejects a unique constraint race', async () => {
      findOne.mockResolvedValue(null);
      create.mockImplementation((value: Partial<User>) => value);
      const driverError = Object.assign(new Error('duplicate'), { code: '23505' });
      save.mockRejectedValue(new QueryFailedError('INSERT', [], driverError));

      await expect(
        authService.signup({ email: 'user@example.com', password: 'password1' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('login', () => {
    it('returns the user when credentials match', async () => {
      getOne.mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        passwordHash: 'hashed-password',
        role: UserRole.Admin,
      });

      await expect(
        authService.login({ email: '  User@Example.COM ', password: 'password1' }),
      ).resolves.toEqual({ id: 1, email: 'user@example.com', role: UserRole.Admin });
      expect(where).toHaveBeenCalledWith('user.email = :email', { email: 'user@example.com' });
      expect(bcrypt.compare).toHaveBeenCalledWith('password1', 'hashed-password');
    });

    it('compares against a dummy hash when the email is unknown', async () => {
      getOne.mockResolvedValue(null);
      jest.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(
        authService.login({ email: 'missing@example.com', password: 'password1' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(bcrypt.hash).toHaveBeenCalledWith('timing-dummy', 10);
      expect(bcrypt.compare).toHaveBeenCalledWith('password1', 'hashed-password');
    });

    it('rejects a wrong password', async () => {
      getOne.mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        passwordHash: 'hashed-password',
        role: UserRole.User,
      });
      jest.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(
        authService.login({ email: 'user@example.com', password: 'wrongpass' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('getMe', () => {
    it('returns the current user', async () => {
      findOne.mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        role: UserRole.User,
      });

      await expect(authService.getMe(1)).resolves.toEqual({
        id: 1,
        email: 'user@example.com',
        role: UserRole.User,
      });
    });

    it('rejects a missing user', async () => {
      findOne.mockResolvedValue(null);

      await expect(authService.getMe(99)).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('createToken', () => {
    it('signs a jwt for the user', async () => {
      await expect(
        authService.createToken({ id: 1, email: 'user@example.com', role: UserRole.Admin }),
      ).resolves.toBe('jwt-token');
      expect(signAsync).toHaveBeenCalledWith({
        sub: 1,
        email: 'user@example.com',
        role: UserRole.Admin,
      });
    });
  });
});
