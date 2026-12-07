const store = new Map();

export function cacheGet(key) {
  const hit = store.get(key);
  if (!hit) return null;
  if (hit.expires < Date.now()) {
    store.delete(key);
    return null;
  }
  return hit.value;
}

export function cacheSet(key, value, ttlMs = 10 * 60 * 1000) {
  store.set(key, { value, expires: Date.now() + ttlMs });
  if (store.size > 200) {
    const now = Date.now();
    for (const [k, v] of store) if (v.expires < now) store.delete(k);
  }
  return value;
}

export async function cacheGetOrSet(key, fn, ttlMs) {
  const hit = cacheGet(key);
  if (hit) return { ...hit, cached: true };
  const value = await fn();
  cacheSet(key, value, ttlMs);
  return { ...value, cached: false };
}
