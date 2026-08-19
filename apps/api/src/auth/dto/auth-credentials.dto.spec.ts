import { describe, expect, it } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AuthCredentialsDto } from './auth-credentials.dto';

describe('AuthCredentialsDto', () => {
  async function parse(input: Record<string, unknown>) {
    const dto = plainToInstance(AuthCredentialsDto, input);
    const errors = await validate(dto);
    return { dto, errors };
  }

  it('accepts valid credentials and normalizes email', async () => {
    const { dto, errors } = await parse({
      email: '  User@Example.COM ',
      password: 'password1',
    });

    expect(errors).toHaveLength(0);
    expect(dto.email).toBe('user@example.com');
    expect(dto.password).toBe('password1');
  });

  it('rejects an invalid email', async () => {
    const { errors } = await parse({
      email: 'not-an-email',
      password: 'password1',
    });

    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });

  it('rejects a short password', async () => {
    const { errors } = await parse({
      email: 'user@example.com',
      password: 'short',
    });

    expect(errors.some((error) => error.property === 'password')).toBe(true);
  });
});
