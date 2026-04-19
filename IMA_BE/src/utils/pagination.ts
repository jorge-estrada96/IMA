import type { Request } from "express";

const DEFAULT_LIMIT = 20;

export function parsePage(value: unknown): number {
  const n = typeof value === "string" ? parseInt(value, 10) : Number(value);

  if (!Number.isFinite(n) || n < 1) {
    return 1;
  }

  return Math.floor(n);
}

/** No upper cap. Invalid or missing values fall back to `DEFAULT_LIMIT` when paginating. */
export function parseLimit(value: unknown): number {
  const n = typeof value === "string" ? parseInt(value, 10) : Number(value);

  if (!Number.isFinite(n) || n < 1) {
    return DEFAULT_LIMIT;
  }

  return Math.floor(n);
}

/** True if the client sent `page` and/or `limit` (pagination mode). */
export function paginationRequested(req: Request): boolean {
  return req.query.page !== undefined || req.query.limit !== undefined;
}

export type ListSortOrder = "asc" | "desc";

/** Common list query shape: page, limit, optional text search and sort. */
export interface ListQueryParams<T extends Record<string, unknown>> {
  /** When false, callers should return the full filtered set (no slice). */
  paginate: boolean;
  page: number;
  limit: number;
  search?: string;
  sortBy?: keyof T;
  sortOrder: ListSortOrder;
}

/**
 * Reads `page`, `limit`, `search` / `q`, `sort`, `order` from the query string.
 * `allowedSortFields` whitelists values for `sort`.
 */
export function parseListParams<T extends Record<string, unknown>>(
  req: Request,
  allowedSortFields: readonly string[]
): ListQueryParams<T> {
  const paginate = paginationRequested(req);
  const page = paginate ? parsePage(req.query.page) : 1;
  const limit = paginate ? parseLimit(req.query.limit) : 0;

  const rawSearch =
    typeof req.query.search === "string"
      ? req.query.search
      : typeof req.query.q === "string"
        ? req.query.q
        : undefined;
  const search = rawSearch?.trim() || undefined;

  const sortRaw =
    typeof req.query.sort === "string" ? req.query.sort.trim() : undefined;
  const sortBy =
    sortRaw && allowedSortFields.includes(sortRaw)
      ? (sortRaw as keyof T)
      : undefined;

  const orderRaw =
    typeof req.query.order === "string"
      ? req.query.order.toLowerCase().trim()
      : "asc";
  const sortOrder: ListSortOrder = orderRaw === "desc" ? "desc" : "asc";

  return { paginate, page, limit, search, sortBy, sortOrder };
}
