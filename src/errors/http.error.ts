export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_SERVER_ERROR = 500,
  CONFLICT = 409,
  METHOD_NOT_ALLOWED = 405,
}

class AppError extends Error {
  status: number
  constructor(message: string, status: number = HttpStatus.BAD_REQUEST) {
    super(message)
    this.name = 'AppError'
    this.status = status
  }
}

class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, HttpStatus.NOT_FOUND)
  }
}

class InvalidDataError extends AppError {
  constructor(message: string = 'Invalid data provided') {
    super(message)
  }
}

class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, HttpStatus.UNAUTHORIZED)
  }
}

class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, HttpStatus.FORBIDDEN)
  }
}

class ConflictError extends AppError {
  constructor(message: string = 'Conflict') {
    super(message, HttpStatus.CONFLICT)
  }
}

class MethodNotAllowedError extends AppError {
  constructor(message: string = 'Method not allowed') {
    super(message, HttpStatus.METHOD_NOT_ALLOWED)
  }
}

export {
  AppError,
  NotFoundError,
  InvalidDataError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  MethodNotAllowedError,
}
