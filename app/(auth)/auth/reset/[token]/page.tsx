import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PasswordResetForm } from '@/components/forms/password-reset-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { verifyToken } from '@/lib/auth/tokens';

interface Props {
  params: { token: string };
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Choose a new password' };
}

export default async function PasswordResetPage({ params }: Props) {
  const valid = await verifyToken(params.token, 'password-reset');
  if (!valid) {
    notFound();
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>Passwords must be strong to protect your workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <PasswordResetForm token={params.token} />
      </CardContent>
    </Card>
  );
}
