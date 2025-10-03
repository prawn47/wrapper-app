'use client';

import * as React from 'react';
import { ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription, ToastClose, ToastAction } from '@radix-ui/react-toast';
import { cn } from '@/lib/utils';
import { buttonVariants } from './button';

const ToastViewportImpl = React.forwardRef<
  React.ElementRef<typeof ToastViewport>,
  React.ComponentPropsWithoutRef<typeof ToastViewport>
>(({ className, ...props }, ref) => (
  <ToastViewport
    ref={ref}
    className={cn(
      'fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:top-auto sm:bottom-0 sm:right-0 sm:flex-col md:max-w-[420px]',
      className
    )}
    {...props}
  />
));
ToastViewportImpl.displayName = ToastViewport.displayName;

const ToastRoot = React.forwardRef<
  React.ElementRef<typeof Toast>,
  React.ComponentPropsWithoutRef<typeof Toast>
>(({ className, ...props }, ref) => (
  <Toast
    ref={ref}
    className={cn(
      'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border border-border bg-background p-4 pr-6 text-foreground shadow-lg transition-all data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:translate-x-[100%] data-[swipe=cancel]:translate-x-0 data-[swipe=end]:opacity-0',
      className
    )}
    {...props}
  />
));
ToastRoot.displayName = Toast.displayName;

const ToastActionElement = React.forwardRef<
  React.ElementRef<typeof ToastAction>,
  React.ComponentPropsWithoutRef<typeof ToastAction>
>(({ className, ...props }, ref) => (
  <ToastAction
    ref={ref}
    className={cn(buttonVariants({ variant: 'outline' }), className)}
    {...props}
  />
));
ToastActionElement.displayName = ToastAction.displayName;

export type ToastActionElement = React.ReactElement<typeof ToastActionElement>;
export interface ToastProps {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
}

const Toaster = ({ toasts }: { toasts: ToastProps[] }) => {
  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, ...props }) => (
        <ToastRoot key={id} {...props}>
          <div className="grid gap-1">
            {title && <ToastTitle className="text-sm font-semibold">{title}</ToastTitle>}
            {description && (
              <ToastDescription className="text-sm text-muted-foreground">
                {description}
              </ToastDescription>
            )}
          </div>
          {action}
          <ToastClose className="absolute right-1 top-1 rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring group-hover:opacity-100">
            ×
          </ToastClose>
        </ToastRoot>
      ))}
      <ToastViewportImpl />
    </ToastProvider>
  );
};

export { Toaster };
