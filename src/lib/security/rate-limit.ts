/**
 * Rate limiter with optional Upstash Redis REST backend and in-memory fallback.
 * Used for login endpoints, TTS generation, and view beacons.
 */

export interface RateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  resetAt: number
}

interface MemoryBucket {
  count: number
  resetAt: number
}

const memoryBuckets = new Map<string, MemoryBucket>()

export interface RateLimitOptions {
  key: string
  limit: number
  windowSeconds: number
}

function checkMemoryRateLimit({ key, limit, windowSeconds }: RateLimitOptions): RateLimitResult {
  const now = Date.now()
  const windowMs = windowSeconds * 1000
  const existing = memoryBuckets.get(key)

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs
    memoryBuckets.set(key, { count: 1, resetAt })
    // Opportunistic cleanup to keep memory bounded in serverless containers
    if (memoryBuckets.size > 5000) {
      for (const [bucketKey, bucket] of memoryBuckets.entries()) {
        if (bucket.resetAt <= now) memoryBuckets.delete(bucketKey)
      }
    }
    return { allowed: true, limit, remaining: Math.max(0, limit - 1), resetAt }
  }

  if (existing.count >= limit) {
    return { allowed: false, limit, remaining: 0, resetAt: existing.resetAt }
  }

  existing.count += 1
  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  }
}

export async function checkRateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!redisUrl || !redisToken) {
    return checkMemoryRateLimit(options)
  }

  try {
    const windowKey = `mm:rl:${options.key}:${Math.floor(Date.now() / (options.windowSeconds * 1000))}`
    const response = await fetch(`${redisUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', windowKey],
        ['EXPIRE', windowKey, options.windowSeconds],
      ]),
    })

    if (!response.ok) {
      return checkMemoryRateLimit(options)
    }

    const data = (await response.json()) as Array<{ result?: number }>
    const count = Number(data?.[0]?.result ?? 1)
    const resetAt =
      (Math.floor(Date.now() / (options.windowSeconds * 1000)) + 1) * options.windowSeconds * 1000

    return {
      allowed: count <= options.limit,
      limit: options.limit,
      remaining: Math.max(0, options.limit - count),
      resetAt,
    }
  } catch {
    return checkMemoryRateLimit(options)
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown'
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}
