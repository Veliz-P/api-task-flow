import { createClient } from 'redis'
import config from './config'

const redisClient = createClient({
  url: config.redisUrl,
})

redisClient.on('connect', () => {
  console.log('Redis client connected!')
})

redisClient.on('error', (err) => {
  console.error('Redis client error: ', err)
})

async function initRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect()
  }
}

export default redisClient

export { initRedis }
