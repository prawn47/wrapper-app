'use client';

import { signOut } from 'next-auth/react';
import { Button } from './ui/button';

type Props = {
  className?: string;
};

export function SignOutButton({ className }: Props) {
  return (
    <Button
      variant="ghost"
      className={className}
      onClick={() => {
        void signOut({ callbackUrl: '/' });
      }}
    >
      Sign out
    </Button>
  );
}
