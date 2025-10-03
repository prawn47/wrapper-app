import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ProfileForm } from '@/components/forms/profile-form';
import { PasswordChangeForm } from '@/components/forms/password-change-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default async function SettingsPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: { accounts: true }
  });
  const loginEvents = await prisma.loginEvent.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: 'desc' },
    take: 10
  });

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Account settings</h1>
          <p className="text-muted-foreground">Manage your profile, security, and billing.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/app/settings/billing">Billing portal</Link>
        </Button>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your contact details and workspace preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm
              name={user.name ?? ''}
              email={user.email}
              phone={user.phone}
              marketingOptIn={user.marketingOptIn}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Rotate your password to keep your workspace secure.</CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordChangeForm />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Connected providers</CardTitle>
            <CardDescription>Link social providers for faster sign-in.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium">Google</p>
                <p className="text-muted-foreground">
                  {user.accounts.some((account) => account.provider === 'google')
                    ? 'Connected to your workspace.'
                    : 'Not connected yet.'}
                </p>
              </div>
              <Button variant="secondary" asChild>
                <Link href="/api/auth/signin/google">Manage</Link>
              </Button>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium">Credentials</p>
                <p className="text-muted-foreground">
                  {user.passwordHash ? 'Password sign-in enabled.' : 'Set a password to enable credentials login.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security log</CardTitle>
            <CardDescription>Recent sign-ins including location and provider.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              {loginEvents.length === 0 ? (
                <p className="text-muted-foreground">No sign-ins recorded yet.</p>
              ) : (
                loginEvents.map((event) => (
                  <div key={event.id} className="rounded-md border p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">{event.provider}</span>
                      <span className="text-xs text-muted-foreground">
                        {event.createdAt.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">IP: {event.ip}</p>
                    <p className="text-xs text-muted-foreground">UA: {event.userAgent}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
