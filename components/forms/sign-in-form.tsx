'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { z } from 'zod';
import { signInSchema } from '@/lib/validations/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  type FormFieldRenderProps
} from '@/components/ui/form';
import { toast } from '@/components/ui/use-toast';

export function SignInForm() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: '',
      password: ''
    }
  });

  const onSubmit = (values: z.infer<typeof signInSchema>) => {
    startTransition(async () => {
      const result = await signIn('credentials', {
        identifier: values.identifier,
        password: values.password,
        redirect: false,
        callbackUrl: '/app'
      });
      if (result?.error) {
        toast({ title: 'Unable to sign in', description: result.error });
      } else {
        window.location.href = '/app';
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="identifier"
          render={(renderProps: FormFieldRenderProps) => {
            const { field } = renderProps;
            return (
              <FormItem>
                <FormLabel>Email or username</FormLabel>
                <FormControl>
                  <Input autoComplete="username" placeholder="you@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="password"
          render={(renderProps: FormFieldRenderProps) => {
            const { field } = renderProps;
            return (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="current-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? 'Signing in…' : 'Sign in'}
        </Button>
        <div className="flex flex-col gap-3">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => signIn('google', { callbackUrl: '/app' })}
          >
            Continue with Google
          </Button>
          <Button type="button" variant="ghost" className="w-full" asChild>
            <Link href="/auth/sms">Use SMS magic link</Link>
          </Button>
          <Link className="text-sm text-muted-foreground hover:text-foreground" href="/auth/reset/request">
            Forgot your password?
          </Link>
        </div>
      </form>
    </Form>
  );
}
