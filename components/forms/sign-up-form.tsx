'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signIn } from 'next-auth/react';
import { registerUser } from '@/app/(auth)/auth/signup/actions';
import { signUpSchema } from '@/lib/validations/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  type FormFieldRenderProps
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from '@/components/ui/use-toast';

export function SignUpForm() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      username: '',
      email: '',
      password: '',
      phone: '',
      marketingOptIn: false
    }
  });

  const onSubmit = (values: z.infer<typeof signUpSchema>) => {
    startTransition(async () => {
      const result = await registerUser(values);
      if (result?.error) {
        const message = Object.values(result.error)
          .flat()
          .filter(Boolean)
          .join(', ');
        toast({ title: 'Unable to create account', description: message || 'Please try again.' });
        return;
      }
      toast({ title: 'Account created', description: 'Welcome! Redirecting to your dashboard...' });
      await signIn('credentials', {
        identifier: values.email,
        password: values.password,
        redirect: true,
        callbackUrl: '/app'
      });
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={(renderProps: FormFieldRenderProps) => {
              const { field } = renderProps;
              return (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input autoComplete="name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="username"
            render={(renderProps: FormFieldRenderProps) => {
              const { field } = renderProps;
              return (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input autoComplete="username" placeholder="team-acme" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="email"
            render={(renderProps: FormFieldRenderProps) => {
              const { field } = renderProps;
              return (
                <FormItem className="md:col-span-2">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="phone"
            render={(renderProps: FormFieldRenderProps) => {
              const { field } = renderProps;
              return (
                <FormItem className="md:col-span-2">
                  <FormLabel>Phone (SMS magic link)</FormLabel>
                  <FormControl>
                    <Input placeholder="+15551234567" autoComplete="tel" {...field} />
                  </FormControl>
                  <FormDescription>We&apos;ll send login magic links using this number.</FormDescription>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
        </div>
        <FormField
          control={form.control}
          name="password"
          render={(renderProps: FormFieldRenderProps) => {
            const { field } = renderProps;
            return (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" {...field} />
                </FormControl>
                <FormDescription>Use at least 12 characters with a mix of numbers and symbols.</FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="marketingOptIn"
          render={(renderProps: FormFieldRenderProps) => {
            const { field } = renderProps;
            return (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Product updates</FormLabel>
                  <FormDescription>
                    Receive launch announcements and early access invites from our team. No spam.
                  </FormDescription>
                </div>
              </FormItem>
            );
          }}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </Form>
  );
}
