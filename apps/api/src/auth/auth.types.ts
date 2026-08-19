import { UserRole } from '../users/user-role';

export type PublicUser = {
  id: number;
  email: string;
  role: UserRole;
};

export type JwtPayload = {
  sub: number;
  email: string;
  role: UserRole;
};
