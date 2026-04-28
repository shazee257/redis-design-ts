interface KeyValue {
  value: string;
  expiry?: number;
}

export class RedisStore {
  private store: Map<string, KeyValue> = new Map();

  set(key: string, value: string, ttl?: number): void {
    const expiry = ttl ? Date.now() + ttl : undefined;
    this.store.set(key, { value, expiry });
  }

  get(key: string): string | null {
    const kv = this.store.get(key);
    if (!kv) return null;
    if (kv.expiry && Date.now() > kv.expiry) {
      this.store.delete(key);
      return null;
    }
    return kv.value;
  }

  del(key: string): number {
    return this.store.delete(key) ? 1 : 0;
  }

  exists(key: string): number {
    const val = this.get(key);
    return val !== null ? 1 : 0;
  }

  keys(pattern: string): string[] {
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    const keys: string[] = [];
    for (const key of this.store.keys()) {
      if (regex.test(key)) {
        const kv = this.store.get(key)!;
        if (!kv.expiry || Date.now() <= kv.expiry) {
          keys.push(key);
        }
      }
    }
    return keys;
  }

  expire(key: string, ttl: number): number {
    const kv = this.store.get(key);
    if (!kv) return 0;
    kv.expiry = Date.now() + ttl;
    return 1;
  }

  ttl(key: string): number {
    const kv = this.store.get(key);
    if (!kv) return -2;
    if (!kv.expiry) return -1;
    const remaining = kv.expiry - Date.now();
    return remaining <= 0 ? -2 : Math.floor(remaining / 1000);
  }
}

export const redisStore = new RedisStore();
