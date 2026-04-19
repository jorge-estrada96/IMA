import type { ListQueryParams, ListSortOrder } from "../utils/pagination";

export interface warehouseTypes extends Record<string, unknown> {
  name: string;
  description: string;
}

export type WarehouseSortOrder = ListSortOrder;

export type WarehouseListParams = ListQueryParams<warehouseTypes>;

export interface PaginatedWarehouses {
  data: warehouseTypes[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
