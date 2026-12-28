import { Redis } from "@upstash/redis";

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!(url && token)) {
    return null;
  }
  return new Redis({ url, token });
}

export async function withWriteLock<T>(
  lockKey: string,
  fn: () => Promise<T>,
  ttlMs = 10_000
): Promise<T> {
  const redis = getRedis();
  if (!redis) {
    return fn();
  }

  const token = crypto.randomUUID();
  const acquired = await redis.set(lockKey, token, { nx: true, px: ttlMs });
  if (!acquired) {
    throw new Error("Sistem sedang memproses penulisan lain, silakan coba lagi.");
  }

  try {
    return await fn();
  } finally {
    const current = await redis.get<string>(lockKey);
    if (current === token) {
      await redis.del(lockKey);
    }
  }
}
