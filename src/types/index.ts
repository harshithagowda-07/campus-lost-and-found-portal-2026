export * from './database';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminStats {
  totalReports: number;
  totalLostReports: number;
  totalFoundReports: number;
  pendingReports: number;
  verifiedReports: number;
  matchedReports: number;
  returnedItems: number;
}
