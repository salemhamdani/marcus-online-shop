import { UserRole } from '../users/user-role';

export const SEED_PASSWORD = 'password1';

export const SEED_USERS = [
  { email: 'user@example.com', role: UserRole.User },
  { email: 'admin@example.com', role: UserRole.Admin },
] as const;
