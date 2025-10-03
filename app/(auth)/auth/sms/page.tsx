import type { Metadata } from 'next';
import { signIn } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { SmsMagicForm } from '@/components/forms/sms-magic-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  searchParams: { token?: string };
}

export const metadata: Metadata = {
  title: 'SMS magic link'
};

export default async function SmsMagicPage({ searchParams }: Props) {
  if (searchParams.token) {
    try {
      const result = await signIn('credentials', {
        smsToken: searchParams.token,
        redirect: false
      });
      if (!(result as unknown as { error?: string })?.error) {
        redirect('/app');
      }
      return (
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>SMS link expired</CardTitle>
            <CardDescription>{(result as { error?: string }).error ?? 'Token invalid or already used.'}</CardDescription>
          </CardHeader>
          <CardContent>
            <SmsMagicForm />
          </CardContent>
        </Card>
      );
    } catch (error) {
      return (
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>SMS link error</CardTitle>
            <CardDescription>{(error as Error).message}</CardDescription>
          </CardHeader>
          <CardContent>
            <SmsMagicForm />
          </CardContent>
        </Card>
      );
    }
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Send magic link</CardTitle>
        <CardDescription>Receive a signed SMS link that logs you in instantly.</CardDescription>
      </CardHeader>
      <CardContent>
        <SmsMagicForm />
      </CardContent>
    </Card>
  );
}
