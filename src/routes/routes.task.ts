import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/controller.task'
import { Router } from 'express'
import { authHandler } from '../middleware/auth.middleware'
import { userRateLimiter } from '../middleware/limiters.middleware'

const router = Router()
router.use(authHandler)
router.use(userRateLimiter)
router.get('/', getTasks)
router.post('/', createTask)
router.put('/:id', updateTask)
router.delete('/:id', deleteTask)

export { router as taskRouter }
