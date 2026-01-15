import { Request, Response } from 'express'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/service.task'
import { TaskState } from '../generated/prisma/enums'

class TaskController {
  public static async getTasks(req: Request, res: Response): Promise<void> {
    const { cursor } = req.query
    const pageSize = req.query['page-size']
    if (pageSize && isNaN(Number(pageSize))) {
      res.status(400).json({ message: 'Page size must be a number' })
      return
    }
    const paginatedResult = await getTasks(
      cursor ? Number(cursor) : undefined,
      Number(pageSize) || 20
    )
    res.status(200).json(paginatedResult)
  }

  public static async createTask(req: Request, res: Response): Promise<void> {
    const { title, description, userId } = req.body
    const newTask = await createTask(title, userId, description)
    res.status(201).json(newTask)
  }

  public static async updateTask(req: Request, res: Response): Promise<void> {
    const { title, description, userId, status } = req.body
    const { id } = req.params
    if (!id || isNaN(Number(id))) {
      res.status(400).json({ message: 'Invalid ID parameter' })
      return
    }
    if (
      typeof status !== 'string' ||
      !Object.values(TaskState).includes(status.toLowerCase() as TaskState)
    ) {
      res.status(400).json({ message: 'Invalid task status' })
      return
    }
    const updatedTask = await updateTask(
      Number(id),
      title,
      userId,
      description,
      status as TaskState
    )
    res.status(200).json(updatedTask)
  }

  public static async deleteTask(req: Request, res: Response): Promise<void> {
    const { id } = req.params
    if (!id || isNaN(Number(id))) {
      res.status(400).json({ message: 'Invalid ID parameter' })
      return
    }
    const isDeleted = await deleteTask(Number(id))
    if (isDeleted) {
      res.status(204).json({ message: 'Task deleted successfully' })
    } else {
      res.status(404).json({ message: 'Task not found' })
    }
  }
}

export { TaskController }
