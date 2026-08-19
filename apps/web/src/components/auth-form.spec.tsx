import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { push, apiJson, toast } = vi.hoisted(() => ({
  push: vi.fn(),
  apiJson: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('sonner', () => ({ toast }));

vi.mock('@/lib/api', () => ({
  apiJson,
}));

import { AuthForm } from '@/components/auth-form';
import { AuthProvider } from '@/components/auth-provider';

describe('AuthForm', () => {
  beforeEach(() => {
    push.mockReset();
    apiJson.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    apiJson.mockResolvedValue({ id: 1, email: 'user@example.com', role: 'user' });
  });

  it('logs in and keeps the returned user', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <AuthForm mode="login" />
      </AuthProvider>,
    );

    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'password1');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(apiJson).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'user@example.com', password: 'password1' }),
    });
    expect(toast.success).toHaveBeenCalledWith('Logged in');
    expect(push).toHaveBeenCalledWith('/');
  });
});
