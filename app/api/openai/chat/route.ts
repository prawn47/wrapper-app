import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { generateChatStream } from '@/lib/chat';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null) as { prompt?: string } | null;
  if (!body?.prompt) {
    return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
  }

  try {
    const limit = await enforceRateLimit({ identifier: `chat:${session.user.id}`, limit: 10, window: '60 s' });
    if (!limit.success) {
      return NextResponse.json({ error: 'Please slow down and try again shortly.' }, { status: 429 });
    }
    const stream = await generateChatStream({ userId: session.user.id, prompt: body.prompt });
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
