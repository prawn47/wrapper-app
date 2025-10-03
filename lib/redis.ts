import { Redis as UpstashRedis } from '@upstash/redis';
import IORedis from 'ioredis';

type RedisLike = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, mode?: 'EX', durationSeconds?: number) => Promise<void>;
  del: (key: string) => Promise<void>;
  incr: (key: string) => Promise<number>;
  expire: (key: string, seconds: number) => Promise<void>;
};

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const redisUrl = process.env.REDIS_URL;

let client: RedisLike | null = null;

if (upstashUrl && upstashToken) {
  const upstash = new UpstashRedis({ url: upstashUrl, token: upstashToken });
  client = {
    async get(key) {
      const value = await upstash.get<string | null>(key);
      return value ?? null;
    },
    async set(key, value, mode, durationSeconds) {
      if (mode === 'EX' && durationSeconds) {
        await upstash.set(key, value, { ex: durationSeconds });
      } else {
        await upstash.set(key, value);
      }
    },
    async del(key) {
      await upstash.del(key);
    },
    async incr(key) {
      return upstash.incr(key);
    },
    async expire(key, seconds) {
      await upstash.expire(key, seconds);
    }
  };
}

if (!client) {
  if (!redisUrl) {
    console.warn('Redis URL not configured. Falling back to in-memory store (non-persistent).');
    const store = new Map<string, { value: string; expiresAt: number | null }>();
    client = {
      async get(key) {
        const item = store.get(key);
        if (!item) return null;
        if (item.expiresAt && item.expiresAt < Date.now()) {
          store.delete(key);
          return null;
        }
        return item.value;
      },
      async set(key, value, mode, durationSeconds) {
        const expiresAt = mode === 'EX' && durationSeconds ? Date.now() + durationSeconds * 1000 : null;
        store.set(key, { value, expiresAt });
      },
      async del(key) {
        store.delete(key);
      },
      async incr(key) {
        const existing = store.get(key);
        const current = Number(existing?.value ?? '0');
        const next = current + 1;
        store.set(key, { value: String(next), expiresAt: existing?.expiresAt ?? null });
        return next;
      },
      async expire(key, seconds) {
        const item = store.get(key);
        if (item) {
          item.expiresAt = Date.now() + seconds * 1000;
          store.set(key, item);
        }
      }
    } satisfies RedisLike;
  } else {
    const redis = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false
    });
    client = {
      async get(key) {
        return redis.get(key);
      },
      async set(key, value, mode, durationSeconds) {
        if (mode === 'EX' && durationSeconds) {
          await redis.set(key, value, 'EX', durationSeconds);
        } else {
          await redis.set(key, value);
        }
      },
      async del(key) {
        await redis.del(key);
      },
      async incr(key) {
        return redis.incr(key);
      },
      async expire(key, seconds) {
        await redis.expire(key, seconds);
      }
    };
  }
}

export const redis = client!;

export async function withRateLimitKey(key: string, ttlSeconds: number) {
  const hits = await redis.incr(key);
  if (hits === 1) {
    await redis.expire(key, ttlSeconds);
  }
  return hits;
}
