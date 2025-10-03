import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { clearConversation } from '@/lib/chat';

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await clearConversation(session.user.id);
  return NextResponse.json({ ok: true });
}
