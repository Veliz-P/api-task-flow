import { Request, Response } from 'express'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/service.task'
import { TaskState } from '../generated/prisma/enums'
import { AppError, HttpStatus } from '../errors/http.error'
import { isTaskStatus } from '../services/service.task'
class TaskController {
  public static async getTasks(req: Request, res: Response): Promise<void> {
    const { cursor } = req.query
    const pageSize = req.query['page-size']
    if (pageSize && isNaN(Number(pageSize))) {
      throw new AppError('Page size must be a number')
    }
    const paginatedResult = await getTasks(
      cursor ? Number(cursor) : undefined,
      Number(pageSize) || 20
    )
    res.status(HttpStatus.OK).json(paginatedResult)
  }

  public static async createTask(req: Request, res: Response): Promise<void> {
    const { title, description, userId } = req.body
    const newTask = await createTask(title, userId, description)
    res.status(HttpStatus.CREATED).json(newTask)
  }

  public static async updateTask(req: Request, res: Response): Promise<void> {
    const { title, description, userId, status } = req.body
    const { id } = req.params
    if (!isTaskStatus(status)) {
      throw new AppError('Invalid task status')
    }
    const updatedTask = await updateTask(
      Number(id),
      title,
      userId,
      description,
      status as TaskState
    )
    res.status(HttpStatus.OK).json(updatedTask)
  }

  public static async deleteTask(req: Request, res: Response): Promise<void> {
    const { id } = req.params
    const isDeleted = await deleteTask(Number(id))
    if (!isDeleted) {
      throw new AppError('Task could not be deleted', HttpStatus.NOT_FOUND)
    }
    res.status(HttpStatus.NO_CONTENT).send()
  }
}

export { TaskController }
