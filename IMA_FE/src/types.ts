export interface Warehouse {
  name: string;
  description: string;
}

export interface PaginatedWarehouses {
  data: Warehouse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Product {
  code: string;
  description: string;
  units: string;
  price: number;
  category: string;
  min?: number;
  max?: number;
  pr?: number;
  inventory?: number;
  shortfall?: number;
}

export interface ProductListResponse {
  warehouse: string;
  data: Product[];
  lastSync: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Response from GET /products/inventory?product=... */
export interface ProductInventoryRow {
  warehouse: string;
  inventory: number;
}
