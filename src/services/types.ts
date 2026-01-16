export interface CursorPaginationResult<T> {
  data: T[]
  nextCursor?: number | null
  prevCursor?: number | null
}
