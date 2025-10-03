import { MessageRole } from '@prisma/client';
import { prisma } from './prisma';
import { env } from './env';
import { openai } from './openai';
import { redis } from './redis';

const SYSTEM_PROMPT = env.SYSTEM_PROMPT;

export async function getConversation(userId: string, limit = 20) {
  const messages = await prisma.message.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    take: limit
  });
  return messages;
}

export async function clearConversation(userId: string) {
  await prisma.message.deleteMany({ where: { userId } });
}

export async function appendMessage({
  userId,
  role,
  content
}: {
  userId: string;
  role: MessageRole;
  content: string;
}) {
  return prisma.message.create({
    data: {
      userId,
      role,
      content
    }
  });
}

export async function generateChatStream({
  userId,
  prompt
}: {
  userId: string;
  prompt: string;
}) {
  const history = await getConversation(userId, 30);
  const messages = [
    { role: 'system' as const, content: SYSTEM_PROMPT },
    ...history.map((message) => ({ role: message.role.toLowerCase() as 'user' | 'assistant' | 'system', content: message.content })),
    { role: 'user' as const, content: prompt }
  ];

  const estimatedTokens = approximateTokens(messages.map((msg) => msg.content).join(' '));
  await assertWithinTokenBudget(userId, estimatedTokens);

  await appendMessage({ userId, role: MessageRole.USER, content: prompt });

  const stream = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages,
    stream: true
  });

  const encoder = new TextEncoder();
  let fullText = '';

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const part of stream) {
          const delta = part.choices[0]?.delta?.content ?? '';
          fullText += delta;
          if (delta) {
            controller.enqueue(encoder.encode(delta));
          }
        }
        await appendMessage({ userId, role: MessageRole.ASSISTANT, content: fullText.trim() });
      } catch (error) {
        controller.error(error);
        throw error;
      } finally {
        controller.close();
      }
    }
  });

  await incrementTokenUsage(userId, estimatedTokens);

  return readable;
}

async function assertWithinTokenBudget(userId: string, estimatedTokens: number) {
  if (!env.MAX_TOKENS_PER_DAY) return;
  const key = tokenKey(userId);
  const used = Number((await redis.get(key)) ?? '0');
  if (used + estimatedTokens > env.MAX_TOKENS_PER_DAY) {
    throw new Error('Daily AI usage limit reached');
  }
}

async function incrementTokenUsage(userId: string, estimatedTokens: number) {
  if (!env.MAX_TOKENS_PER_DAY) return;
  const key = tokenKey(userId);
  const used = Number((await redis.get(key)) ?? '0');
  const updated = used + estimatedTokens;
  await redis.set(key, String(updated), 'EX', 60 * 60 * 24);
}

function tokenKey(userId: string) {
  const today = new Date().toISOString().slice(0, 10);
  return `chat:tokens:${userId}:${today}`;
}

function approximateTokens(text: string) {
  return Math.ceil(text.length / 4);
}
