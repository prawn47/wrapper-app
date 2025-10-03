'use client';

import { useToast } from './use-toast';
import { Toaster } from './toast';

export function ToasterProvider() {
  const { toasts } = useToast();
  return <Toaster toasts={toasts} />;
}
