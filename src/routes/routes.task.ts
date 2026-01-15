import { TaskController } from '../controllers/controller.task'
import { Router } from 'express'
import { authHandler } from '../middleware/auth.middleware'

const router = Router()
router.use(authHandler)
router.get('/', TaskController.getTasks)
router.post('/', TaskController.createTask)
router.put('/:id', TaskController.updateTask)
router.delete('/:id', TaskController.deleteTask)

export { router as taskRouter }
