import { redis } from "./redis";

const MENU_TTL_SECONDS = Number(process.env.MENU_CACHE_TTL || 60);

/** In-process fallback when Redis is unavailable — still stops repeat DB hits. */
const memory = new Map<string, { expires: number; value: string }>();

function memoryGet(key: string): string | null {
  const row = memory.get(key);
  if (!row) return null;
  if (Date.now() > row.expires) {
    memory.delete(key);
    return null;
  }
  return row.value;
}

function memorySet(key: string, raw: string, ttl: number) {
  memory.set(key, { value: raw, expires: Date.now() + ttl * 1000 });
}

function memoryDelPrefix(prefix: string) {
  for (const key of memory.keys()) {
    if (key === prefix || key.startsWith(`${prefix}:`)) memory.delete(key);
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const r = await redis();
  if (r) {
    const raw = await r.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  const local = memoryGet(key);
  if (!local) return null;
  try {
    return JSON.parse(local) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttl = MENU_TTL_SECONDS) {
  const raw = JSON.stringify(value);
  const r = await redis();
  if (r) {
    await r.set(key, raw, { EX: ttl });
    return;
  }
  memorySet(key, raw, ttl);
}

/** Wipe every menu cache entry for a store so kitchen edits go live immediately. */
export async function cacheDel(prefix: string) {
  memoryDelPrefix(prefix);

  const r = await redis();
  if (!r) return;

  try {
    const keys = await r.keys(`${prefix}*`);
    if (keys.length) {
      await r.del(keys);
      return;
    }
  } catch (error) {
    console.warn("[menu cacheDel keys]", error instanceof Error ? error.message : error);
  }

  // Fallback when KEYS is blocked: delete common menu GET shapes.
  const modes = ["pub", "all"];
  const versions = ["hf10", "hf9", "hf8", "hf7", "hf6", "hf5"];
  const extras: string[] = [];
  for (const mode of modes) {
    for (const featured of ["true", "false"]) {
      for (const version of versions) {
        extras.push(`${version}:${mode}:::${featured}`);
        extras.push(`${version}:${mode}::`);
      }
    }
  }
  try {
    await r.del([prefix, ...extras.map((extra) => `${prefix}:${extra}`)]);
  } catch (error) {
    console.warn("[menu cacheDel fallback]", error instanceof Error ? error.message : error);
  }
}

export function menuCacheKey(storeId: string, extra = "") {
  return `menu:${storeId}${extra ? `:${extra}` : ""}`;
}
