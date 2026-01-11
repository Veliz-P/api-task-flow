import express from 'express'
import { logger } from './middleware/logger.middleware'
import { errorHandler } from './middleware/error.middleware'
import { authRouter } from './routes/routes.auth'

const app = express()
app.use(express.json())
app.use(logger)
app.use('/api/v1/auth', authRouter)
app.use(errorHandler)

export default app
