import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';
import { UserRole } from '../users/user-role';
import { AUTH_COOKIE_NAME } from './auth-cookie';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: {
    signup: jest.Mock;
    login: jest.Mock;
    createToken: jest.Mock;
    getMe: jest.Mock;
  };
  let res: { cookie: jest.Mock; clearCookie: jest.Mock };

  beforeEach(async () => {
    authService = {
      signup: jest.fn(),
      login: jest.fn(),
      createToken: jest.fn(),
      getMe: jest.fn(),
    };
    res = { cookie: jest.fn(), clearCookie: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(AuthController);
  });

  it('signs up a user', async () => {
    const user = { id: 1, email: 'user@example.com', role: UserRole.User };
    authService.signup.mockResolvedValue(user);

    await expect(
      controller.signup({ email: 'user@example.com', password: 'password1' }),
    ).resolves.toEqual(user);
  });

  it('logs in and sets the auth cookie', async () => {
    const user = { id: 1, email: 'user@example.com', role: UserRole.User };
    authService.login.mockResolvedValue(user);
    authService.createToken.mockResolvedValue('jwt-token');

    await expect(
      controller.login(
        { email: 'user@example.com', password: 'password1' },
        res as unknown as Response,
      ),
    ).resolves.toEqual(user);

    expect(res.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      'jwt-token',
      expect.objectContaining({ httpOnly: true, sameSite: 'none', secure: true }),
    );
  });

  it('returns the current user', async () => {
    const user = { id: 1, email: 'user@example.com', role: UserRole.Admin };
    authService.getMe.mockResolvedValue(user);

    await expect(controller.me(user)).resolves.toEqual(user);
    expect(authService.getMe).toHaveBeenCalledWith(1);
  });

  it('clears the auth cookie on logout', () => {
    controller.logout(res as unknown as Response);

    expect(res.clearCookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      expect.objectContaining({ httpOnly: true, sameSite: 'none', secure: true }),
    );
  });
});
