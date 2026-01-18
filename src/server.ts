import config from './config/config'
import { initRedis } from './config/redis'

async function start() {
  await initRedis()

  const { default: app } = await import('./app')

  app.listen(config.port, () => {
    console.log(`Server listening on port ${config.port}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server', err)
  process.exit(1)
})
