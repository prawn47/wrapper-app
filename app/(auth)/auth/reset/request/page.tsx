import type { Metadata } from 'next';
import { PasswordResetRequestForm } from '@/components/forms/password-reset-request-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Reset password'
};

export default function PasswordResetRequestPage() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Reset your password</CardTitle>
        <CardDescription>We&apos;ll email a secure, time-boxed link to choose a new password.</CardDescription>
      </CardHeader>
      <CardContent>
        <PasswordResetRequestForm />
      </CardContent>
    </Card>
  );
}
