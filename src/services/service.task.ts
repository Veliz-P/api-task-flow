import { prisma } from '../config/db.prisma'
import { TaskState } from '../generated/prisma/enums'
import { Task } from '../generated/prisma/client'

class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function createTask(
  title: string,
  userId: number,
  description?: string
): Promise<Task | void> {
  if (!title.trim() || !userId)
    throw new Error('Required fields not provided, these are: title, userId')
  try {
    return await prisma.task.create({
      data: {
        title,
        description,
        userId: userId,
      },
    })
  } catch (error) {
    console.error(error)
  }
}

async function updateTask(
  id: number,
  title: string,
  userId: number,
  description?: string,
  status: TaskState = TaskState.PENDING,
  isDeleted: boolean = false
): Promise<Task | void> {
  if (!title.trim() || !userId || !id)
    throw new Error('Required fields not provided, these are: title, userId')
  return await prisma.task.update({
    data: {
      title,
      description,
      status,
      userId: userId,
      isDeleted,
    },
    where: {
      id,
    },
  })
}

async function deleteTask(id: number): Promise<boolean | void> {
  if (!id) throw new Error('Task ID is required')
  const deletedTask = await prisma.task.update({
    data: {
      isDeleted: true,
    },
    where: {
      id,
    },
  })
  if (!deletedTask) throw new Error('Task not found')
  return deletedTask.isDeleted
}

interface CursorPaginationResult<T> {
  data: T[]
  nextCursor?: number | null
  prevCursor?: number | null
}

async function getTasks(
  cursor?: number,
  pageSize: number = 20
): Promise<CursorPaginationResult<Task> | [] | void> {
  if (pageSize < 1 || pageSize > 100)
    throw new ApiError('Invalid page size, must be between 1 and 100')
  if (cursor && cursor < 0) throw new ApiError('Invalid cursor value')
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

export { createTask, updateTask, deleteTask, getTasks }

export type { CursorPaginationResult }

export { ApiError }
