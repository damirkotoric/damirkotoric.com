import { createHash } from "node:crypto";
import { getCache, ipAddress, type RuntimeCache } from "@vercel/functions";

const hour = 3600;
const limit = 3;

// Vercel shares the cache between instances in a region. Serialize concurrent
// checks on this worker too, since the cache has no atomic increment operation.
export function createContactLimit(cache: Pick<RuntimeCache, "get" | "set">) {
  const pending = new Map<string, Promise<number>>();
  const local = new Map<string, number[]>();

  async function reserve(key: string) {
    const now = Date.now();
    const cutoff = now - hour * 1000;
    // Keep a bounded fallback if the cache is unavailable or a write is delayed.
    const recent = (local.get(key) ?? []).filter(t => t > cutoff);
    if (recent.length >= limit) return Math.ceil((recent[0] - cutoff) / 1000);
    const shared = await cache.get(key).catch(() => null);
    const remote = Array.isArray(shared) ? shared.filter(t => typeof t === "number" && t > cutoff) : [];
    const times = remote.length >= recent.length ? remote : recent;
    if (times.length >= limit) return Math.min(hour, Math.ceil((times[0] - cutoff) / 1000));

    const next = [...times, now];
    local.delete(key);
    for (const [oldKey, entries] of local) {
      if (local.size < 2048 && entries[entries.length - 1] > cutoff) break;
      local.delete(oldKey);
    }
    local.set(key, next);
    await cache.set(key, next, { ttl: hour, name: "contact-limit" }).catch(() => {});
    return 0;
  }

  return async function retryAfter(request: Request) {
    const ip = ipAddress(request) ?? "unknown";
    const key = createHash("sha256").update("contact:" + ip).digest("hex");
    const previous = pending.get(key) ?? Promise.resolve(0);
    const current = previous.then(() => reserve(key));
    pending.set(key, current);
    try {
      return await current;
    } finally {
      if (pending.get(key) === current) pending.delete(key);
    }
  };
}

export const contactRetryAfter = createContactLimit(getCache({ namespace: "contact-v1" }));
