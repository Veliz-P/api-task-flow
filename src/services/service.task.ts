import { prisma } from '../config/db.prisma'
import { TaskState } from '../generated/prisma/enums'
import { Task } from '../generated/prisma/client'
import { InvalidDataError, NotFoundError } from '../errors/http.error'
import { CursorPaginationResult } from './types'

async function createTask(
  title: string,
  userId: number,
  description?: string
): Promise<Task | void> {
  if (!title.trim() || !userId)
    throw new InvalidDataError(
      'Required fields not provided, these are: title, userId'
    )
  return await prisma.task.create({
    data: {
      title,
      description,
      userId: userId,
    },
  })
}

async function updateTask(
  id: number,
  title: string,
  userId: number,
  description?: string,
  status: TaskState = TaskState.PENDING
): Promise<Task> {
  if (!title.trim() || !userId || !id)
    throw new InvalidDataError(
      'Required fields not provided, these are: title, userId, id'
    )
  if (isNaN(id) || id <= 0) throw new InvalidDataError('Invalid ID')
  if (isNaN(userId) || userId <= 0) throw new InvalidDataError('Invalid userId')
  const task = await prisma.task.findFirst({
    where: {
      id,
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

async function deleteTask(id: number): Promise<boolean> {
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

async function getTasks(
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

function isTaskStatus(value: unknown): value is TaskState {
  return (
    typeof value === 'string' &&
    Object.values(TaskState).includes(value.toLowerCase() as TaskState)
  )
}

export { createTask, updateTask, deleteTask, getTasks, isTaskStatus }

export type { CursorPaginationResult }
