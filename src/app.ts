import express from 'express'
import { logger } from './middleware/logger.middleware'
import { errorHandler } from './middleware/error.middleware'

const app = express()
app.use(express.json())
app.use(logger)
app.use(errorHandler)

export default app
