export type CachedMenuCategory = {
  id?: string;
  name: string;
  slug: string;
  iconUrl?: string | null;
  sortOrder?: number;
};

export type CachedMenuPayload = {
  items: unknown[];
  categories: CachedMenuCategory[];
};

const TTL_MS = 60_000;
const store = new Map<string, { at: number; data: CachedMenuPayload }>();
const inflight = new Map<string, Promise<CachedMenuPayload>>();

function keyFor(all: boolean) {
  return all ? "menu:all" : "menu:pub";
}

/** Invalidate browser menu cache after kitchen edits. */
export function invalidateClientMenuCache() {
  store.clear();
  inflight.clear();
}

/**
 * Shared public menu fetch — dedupes parallel calls (Footer + Home + Menu)
 * and serves a short in-memory TTL so navigating pages does not hammer /api/menu.
 */
export async function fetchCachedMenu(options?: {
  all?: boolean;
  force?: boolean;
}): Promise<CachedMenuPayload> {
  const all = Boolean(options?.all);
  const key = keyFor(all);
  const now = Date.now();

  if (!options?.force) {
    const hit = store.get(key);
    if (hit && now - hit.at < TTL_MS) return hit.data;
  }

  const pending = inflight.get(key);
  if (pending) return pending;

  const request = (async () => {
    const url = all ? "/api/menu?all=true" : "/api/menu";
    const res = await fetch(url, {
      // Browser may reuse HTTP cache; our memory layer covers SPA navigations.
      cache: all ? "no-store" : "default",
      headers: all ? undefined : { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Menu load failed");
    const data = (await res.json()) as CachedMenuPayload;
    const payload: CachedMenuPayload = {
      items: data.items || [],
      categories: data.categories || [],
    };
    store.set(key, { at: Date.now(), data: payload });
    return payload;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, request);
  return request;
}
