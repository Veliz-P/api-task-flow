import express from 'express'
import { logger } from './middleware/logger.middleware'
import { errorHandler } from './middleware/error.middleware'
import { authRouter } from './routes/routes.auth'
import { taskRouter } from './routes/routes.task'
import { globalRateLimiter } from './middleware/limiters.middleware'

const app = express()
app.use(globalRateLimiter)
app.use(express.json())
app.use(logger)
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/tasks', taskRouter)
app.use(errorHandler)

export default app

/*
TODO
| Add cache data service
| Create backend container with docker compose (api)
| Improve req.user body
| Improve soft delete for users
*/
