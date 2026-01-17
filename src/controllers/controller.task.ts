import { Request, Response } from 'express'
import { TaskService } from '../services/service.task'
import { TaskState } from '../generated/prisma/enums'
import { AppError, HttpStatus } from '../errors/http.error'

async function getTasks(req: Request, res: Response): Promise<void> {
  const { cursor } = req.query
  const pageSize = req.query['page-size']
  if (pageSize && isNaN(Number(pageSize))) {
    throw new AppError('Page size must be a number')
  }
  const paginatedResult = await TaskService.getTasks(
    cursor ? Number(cursor) : undefined,
    Number(pageSize) || 20
  )
  res.status(HttpStatus.OK).json(paginatedResult)
}

async function createTask(req: Request, res: Response): Promise<void> {
  const { title, description, userId } = req.body
  const newTask = await TaskService.createTask(title, userId, description)
  res.status(HttpStatus.CREATED).json(newTask)
}

async function updateTask(req: Request, res: Response): Promise<void> {
  const { title, description, userId, status } = req.body
  const { id } = req.params
  if (!TaskService.isTaskStatus(status)) {
    throw new AppError('Invalid task status')
  }
  const updatedTask = await TaskService.updateTask(
    Number(id),
    title,
    userId,
    description,
    status as TaskState
  )
  res.status(HttpStatus.OK).json(updatedTask)
}

async function deleteTask(req: Request, res: Response): Promise<void> {
  const { id } = req.params
  const isDeleted = await TaskService.deleteTask(Number(id))
  if (!isDeleted) {
    throw new AppError('Task could not be deleted', HttpStatus.NOT_FOUND)
  }
  res.status(HttpStatus.NO_CONTENT).send()
}

export { getTasks, createTask, updateTask, deleteTask }
