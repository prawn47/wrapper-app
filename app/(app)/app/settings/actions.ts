'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { profileUpdateSchema, passwordChangeSchema } from '@/lib/validations/auth';
import { saveAvatar } from '@/lib/storage';
import { updateUserProfile, changePassword } from '@/lib/users';

export async function updateProfileAction(_: unknown, form: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized' };
  }
  const name = form.get('name');
  const phone = form.get('phone');
  const marketingOptIn = form.get('marketingOptIn') === 'on';
  const avatar = form.get('avatar');
  let image: string | null = session.user.image ?? null;

  if (avatar instanceof File && avatar.size > 0) {
    image = await saveAvatar(avatar, session.user.id);
  }

  const parsed = profileUpdateSchema.safeParse({
    name,
    phone: phone ? String(phone) : null,
    marketingOptIn,
    image
  });
  if (!parsed.success) {
    return { error: 'Invalid profile details.' };
  }

  try {
    await updateUserProfile({
      userId: session.user.id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      marketingOptIn: parsed.data.marketingOptIn,
      image: parsed.data.image
    });
  } catch (error) {
    return { error: 'Unable to update profile. Ensure phone number is unique.' };
  }
  revalidatePath('/app/settings');
  return { success: true };
}

export async function changePasswordAction(_: unknown, form: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Unauthorized' };
  }
  const currentPassword = form.get('currentPassword');
  const newPassword = form.get('newPassword');
  const confirmNewPassword = form.get('confirmNewPassword');
  const parsed = passwordChangeSchema.safeParse({ currentPassword, newPassword, confirmNewPassword });
  if (!parsed.success) {
    return { error: 'Check your entries and try again.' };
  }
  try {
    await changePassword({
      userId: session.user.id,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword
    });
    return { success: true };
  } catch (error) {
    return { error: (error as Error).message };
  }
}
