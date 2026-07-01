import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const cacheMiddleware = (ttl: number) => async (req: any, res: any, next: any) => {
  const key = `__express__${req.originalUrl || req.url}`;
  const cachedBody = await redis.get(key);

  if (cachedBody) {
    res.send(JSON.parse(cachedBody));
    return;
  }

  res.sendResponse = res.send;
  res.send = (body: any) => {
    redis.set(key, JSON.stringify(body), 'EX', ttl);
    res.sendResponse(body);
  };
  next();
};