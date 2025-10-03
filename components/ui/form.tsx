import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { Slot } from '@radix-ui/react-slot';
import { Controller, FormProvider, useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';

const Form = FormProvider;

type ControllerComponentProps = React.ComponentProps<typeof Controller>;
export type FormFieldRenderProps = Parameters<NonNullable<ControllerComponentProps['render']>>[0];

const FormField = ({ ...props }: ControllerComponentProps) => <Controller {...props} />;

const FormItemContext = React.createContext<{ id: string }>({ id: '' });

const FormItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function FormItem(
  { className, ...props },
  ref
) {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn('space-y-2', className)} {...props} />
    </FormItemContext.Provider>
  );
});

const useFormField = () => {
  const fieldContext = React.useContext(FormItemContext);
  const itemId = fieldContext.id;
  const { getFieldState, formState } = useFormContext();
  const fieldState = getFieldState(itemId, formState);

  return {
    id: itemId,
    formItemId: itemId,
    ...fieldState
  };
};

const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(function FormLabel({ className, ...props }, ref) {
  const { formItemId } = useFormField();

  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn(
        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
        className
      )}
      htmlFor={formItemId}
      {...props}
    />
  );
});

const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot>
>(function FormControl({ ...props }, ref) {
  const { formItemId, error } = useFormField();

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={error ? `${formItemId}-description` : undefined}
      aria-invalid={!!error}
      {...props}
    />
  );
});

const FormDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  function FormDescription({ className, ...props }, ref) {
    const { formItemId } = useFormField();

    return (
      <p
        ref={ref}
        id={`${formItemId}-description`}
        className={cn('text-sm text-muted-foreground', className)}
        {...props}
      />
    );
  }
);

const FormMessage = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  function FormMessage({ className, children, ...props }, ref) {
    const { error, formItemId } = useFormField();
    const body = error ? String(error?.message) : children;
    if (!body) {
      return null;
    }
    return (
      <p
        ref={ref}
        id={`${formItemId}-message`}
        className={cn('text-sm font-medium text-destructive', className)}
        {...props}
      >
        {body}
      </p>
    );
  }
);

export { Form, FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage };
