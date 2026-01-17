import { prisma } from '../config/db.prisma'
import { TaskState } from '../generated/prisma/enums'
import { Task } from '../generated/prisma/client'
import { InvalidDataError, NotFoundError } from '../errors/http.error'
import { CursorPaginationResult } from './types'
import { UserService } from './service.user'

class TaskService {
  constructor() {}

  public static async createTask(
    title: string,
    userId: number,
    description?: string
  ): Promise<Task> {
    if (!title || !userId)
      throw new InvalidDataError(
        'Required fields not provided, these are: title, userId'
      )
    if (isNaN(userId) || userId <= 0)
      throw new InvalidDataError('Invalid userId')
    const user = await UserService.getUserById(userId)
    if (!user) throw new NotFoundError('User not found')
    return await prisma.task.create({
      data: {
        title,
        description,
        userId: userId,
      },
    })
  }

  public static async updateTask(
    id: number,
    title: string,
    userId: number,
    description?: string,
    status: TaskState = TaskState.PENDING
  ): Promise<Task> {
    if (!title || !userId || !id)
      throw new InvalidDataError(
        'Required fields not provided, these are: title, userId, id'
      )
    if (isNaN(id) || id <= 0) throw new InvalidDataError('Invalid ID')
    if (isNaN(userId) || userId <= 0)
      throw new InvalidDataError('Invalid userId')
    const user = await UserService.getUserById(userId)
    if (!user) throw new NotFoundError('User not found')

    const task = await prisma.task.findFirst({
      where: {
        id,
        userId,
        isDeleted: false,
      },
    })
    if (!task) throw new NotFoundError('Task not found')
    return await prisma.task.update({
      data: {
        title,
        description,
        status,
        userId: userId,
      },
      where: {
        id,
      },
    })
  }

  public static async deleteTask(id: number): Promise<boolean> {
    if (!id) throw new InvalidDataError('Task ID is required')
    if (isNaN(id) || id <= 0) throw new InvalidDataError('Invalid ID')
    const deletedTask = await prisma.task.update({
      data: {
        isDeleted: true,
      },
      where: {
        id,
      },
    })
    if (!deletedTask) throw new NotFoundError('Task not found')
    return deletedTask.isDeleted
  }

  public static async getTasks(
    cursor?: number,
    pageSize: number = 20
  ): Promise<CursorPaginationResult<Task> | []> {
    if (pageSize < 1 || pageSize > 100)
      throw new InvalidDataError('Invalid page size, must be between 1 and 100')
    if (cursor && cursor < 0) throw new InvalidDataError('Invalid cursor value')
    //current cursor field: ID
    let resultSet = await prisma.task.findMany({
      take: pageSize + 1,
      where: {
        isDeleted: false,
        id: {
          gt: cursor || 0,
        },
      },
      orderBy: {
        id: 'asc',
      },
    })
    const previousResultSet = await prisma.task.findMany({
      take: pageSize,
      where: {
        isDeleted: false,
        id: {
          lt: cursor || 0,
        },
      },
      orderBy: {
        id: 'desc',
      },
      omit: {
        description: true,
        userId: true,
        isDeleted: true,
        status: true,
      },
    })
    const nextCursor = resultSet[pageSize - 1]?.id || null
    const prevCursor = previousResultSet[0]?.id || null
    return {
      data: resultSet.slice(0, pageSize - 1),
      nextCursor,
      prevCursor,
    }
  }

  public static isTaskStatus(value: unknown): value is TaskState {
    return (
      typeof value === 'string' &&
      Object.values(TaskState).includes(value.toLowerCase() as TaskState)
    )
  }
}

export { TaskService }
