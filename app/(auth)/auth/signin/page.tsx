import type { Metadata } from 'next';
import Link from 'next/link';
import { SignInForm } from '@/components/forms/sign-in-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Sign in'
};

export default function SignInPage() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Access your account using credentials, Google, or SMS magic link.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <SignInForm />
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/auth/signup" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
