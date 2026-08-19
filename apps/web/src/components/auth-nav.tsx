'use client';

import Link from 'next/link';

import { useAuth } from '@/components/auth-provider';
import { Button, buttonVariants } from '@/components/ui/button';

export function AuthNav() {
  const { user, ready, logout } = useAuth();

  if (!ready) {
    return <span className="text-muted-foreground text-sm">…</span>;
  }

  if (!user) {
    return (
      <Link href="/login" className={buttonVariants()}>
        Login
      </Link>
    );
  }

  return (
    <span className="flex items-center gap-3">
      <span className="text-muted-foreground text-sm">{user.email}</span>
      <Button type="button" variant="outline" onClick={() => void logout()}>
        Log out
      </Button>
    </span>
  );
}
