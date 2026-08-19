import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { AuthCredentialsDto } from './auth-credentials.dto';

describe('AuthCredentialsDto', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });
  const metadata: ArgumentMetadata = {
    type: 'body',
    metatype: AuthCredentialsDto,
  };

  it('accepts valid credentials and normalizes email', async () => {
    await expect(
      pipe.transform({ email: '  User@Example.COM ', password: 'password1' }, metadata),
    ).resolves.toEqual({ email: 'user@example.com', password: 'password1' });
  });

  it('rejects an invalid email', async () => {
    await expect(
      pipe.transform({ email: 'not-an-email', password: 'password1' }, metadata),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a short password', async () => {
    await expect(
      pipe.transform({ email: 'user@example.com', password: 'short' }, metadata),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a password longer than 72 characters', async () => {
    await expect(
      pipe.transform({ email: 'user@example.com', password: 'p'.repeat(73) }, metadata),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a client-supplied role', async () => {
    await expect(
      pipe.transform({ email: 'user@example.com', password: 'password1', role: 'admin' }, metadata),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
