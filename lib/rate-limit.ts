import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { redis } from './redis';

const upstashRedis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      })
    : null;

type LimitConfig = {
  limit: number;
  window: string;
  identifier: string;
};

export async function enforceRateLimit({ identifier, limit, window }: LimitConfig) {
  try {
    if (upstashRedis) {
      const limiter = new Ratelimit({
        redis: upstashRedis,
        limiter: Ratelimit.fixedWindow(limit, window as any)
      });
      const { success, remaining, reset } = await limiter.limit(identifier);
      return { success, pending: remaining, reset };
    }
    const windowSeconds = parseDuration(window);
    const key = `rate:${identifier}`;
    const attempts = await withLocalLimit(key, windowSeconds, limit);
    return {
      success: attempts <= limit,
      pending: Math.max(limit - attempts, 0),
      reset: Date.now() + windowSeconds * 1000
    };
  } catch (error) {
    console.error('Rate limit error:', error);
    // Return a default success response if there's an error
    return {
      success: true,
      pending: limit,
      reset: Date.now() + 600000 // 10 minutes
    };
  }
}

async function withLocalLimit(key: string, ttlSeconds: number, limit: number) {
  const hits = await redis.incr(key);
  if (hits === 1) {
    await redis.expire(key, ttlSeconds);
  }
  return hits;
}

function parseDuration(value: string): number {
  const [amount, unit] = value.trim().split(' ');
  const count = Number(amount);
  if (Number.isNaN(count)) {
    throw new Error(`Invalid rate limit duration: ${value}`);
  }
  switch (unit) {
    case 's':
    case 'second':
    case 'seconds':
      return count;
    case 'm':
    case 'minute':
    case 'minutes':
      return count * 60;
    case 'h':
    case 'hour':
    case 'hours':
      return count * 60 * 60;
    default:
      throw new Error(`Unsupported duration unit: ${unit}`);
  }
}
