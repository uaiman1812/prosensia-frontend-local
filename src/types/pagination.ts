// ✅ Generic Pagination Interface — NO hardcoded types!
export interface PaginationPayload<T> {
  data: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
}