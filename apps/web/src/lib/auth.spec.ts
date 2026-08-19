import { describe, expect, it } from 'vitest';

import { credentialsSchema } from './auth';

describe('credentialsSchema', () => {
  it('normalizes email', () => {
    const parsed = credentialsSchema.parse({
      email: '  User@Example.COM ',
      password: 'password1',
    });
    expect(parsed.email).toBe('user@example.com');
  });

  it('rejects a short password', () => {
    const result = credentialsSchema.safeParse({
      email: 'user@example.com',
      password: 'short',
    });
    expect(result.success).toBe(false);
  });
});
