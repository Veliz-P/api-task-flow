import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/controller.task'
import { Router } from 'express'
import { authHandler } from '../middleware/auth.middleware'
import { userRateLimiter } from '../middleware/limiters.middleware'
import { allowMethods, HttpMethod } from '../middleware/method.middleware'
const availableMethods: HttpMethod[] = ['get', 'post', 'patch', 'delete']

const router = Router()
router.use(allowMethods(availableMethods))
router.use(authHandler)
router.use(userRateLimiter)
router.get('/', getTasks)
router.post('/', createTask)
router.patch('/:id', updateTask)
router.delete('/:id', deleteTask)

export { router as taskRouter }
