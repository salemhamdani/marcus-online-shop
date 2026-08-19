import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Email is required').email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
});

export type CredentialsValues = z.infer<typeof credentialsSchema>;

export type UserRole = 'user' | 'admin';

export type PublicUser = {
  id: number;
  email: string;
  role: UserRole;
};
