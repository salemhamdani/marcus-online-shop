import { isUniqueViolation } from './postgres-error';
import { QueryFailedError } from 'typeorm';

describe('isUniqueViolation', () => {
  it('detects postgres unique violations', () => {
    const driverError = Object.assign(new Error('duplicate'), { code: '23505' });
    expect(isUniqueViolation(new QueryFailedError('INSERT', [], driverError))).toBe(true);
  });

  it('rejects other errors', () => {
    expect(isUniqueViolation(new Error('nope'))).toBe(false);
    const driverError = Object.assign(new Error('other'), { code: '23503' });
    expect(isUniqueViolation(new QueryFailedError('INSERT', [], driverError))).toBe(false);
  });
});
