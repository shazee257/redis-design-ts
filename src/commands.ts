import { redisStore } from './store';
import { encode, RespValue } from './parser';

export function handleCommand(args: string[]): string {
  if (args.length === 0) return encode('ERR wrong number of arguments');
  const cmd = args[0].toUpperCase();

  if (cmd === 'SET') {
    if (args.length < 3) return encode('ERR wrong number of arguments for SET');
    const key = args[1];
    const value = args[2];
    let ttl: number | undefined;
    if (args.length >= 4 && args[3].toUpperCase() === 'EX') {
      ttl = parseInt(args[4], 10) * 1000;
    }
    redisStore.set(key, value, ttl);
    return encode('OK');
  }

  if (cmd === 'GET') {
    if (args.length < 2) return encode('ERR wrong number of arguments for GET');
    const key = args[1];
    const val = redisStore.get(key);
    if (val === null) return encode(null);
    return encode(val);
  }

  if (cmd === 'DEL') {
    if (args.length < 2) return encode('ERR wrong number of arguments for DEL');
    const keys = args.slice(1);
    let count = 0;
    for (const key of keys) {
      count += redisStore.del(key);
    }
    return encode(count);
  }

  if (cmd === 'EXISTS') {
    if (args.length < 2) return encode('ERR wrong number of arguments for EXISTS');
    const keys = args.slice(1);
    let count = 0;
    for (const key of keys) {
      count += redisStore.exists(key);
    }
    return encode(count);
  }

  if (cmd === 'KEYS') {
    if (args.length < 2) return encode('ERR wrong number of arguments for KEYS');
    const pattern = args[1];
    const keys = redisStore.keys(pattern);
    return encode(keys);
  }

  if (cmd === 'EXPIRE') {
    if (args.length < 3) return encode('ERR wrong number of arguments for EXPIRE');
    const key = args[1];
    const ttl = parseInt(args[2], 10);
    const result = redisStore.expire(key, ttl * 1000);
    return encode(result);
  }

  if (cmd === 'TTL') {
    if (args.length < 2) return encode('ERR wrong number of arguments for TTL');
    const key = args[1];
    const result = redisStore.ttl(key);
    return encode(result);
  }

  if (cmd === 'PING') {
    return encode(args[1] || 'PONG');
  }

  if (cmd === 'FLUSHDB') {
    return encode('OK');
  }

  return encode(`ERR unknown command '${cmd}'`);
}
