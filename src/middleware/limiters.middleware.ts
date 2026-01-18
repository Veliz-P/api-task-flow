import rateLimit from 'express-rate-limit'
import { ApiRequest } from './auth.middleware'
import redisClient from '../config/redis'
import RedisStore from 'rate-limit-redis'

function createRedisRateLimitStore(prefix: string = 'rl:'): RedisStore {
  return new RedisStore({
    sendCommand: (...args: string[]) => redisClient.sendCommand(args),
    prefix,
  })
}

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes',
  },
  store: createRedisRateLimitStore('global:rl:'),
})

export const userRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this user, please try again later.',
    retryAfter: '1 minute',
  },
  keyGenerator: (req: ApiRequest) => {
    if (!req.user) throw new Error('Auth rate limiter called without user')
    return `usr:${req.user}`
  },
  store: createRedisRateLimitStore('usr:rl:'),
})

export const authRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts, please try again later.',
    retryAfter: '5 minutes',
  },
  store: createRedisRateLimitStore('auth:rl:'),
})
