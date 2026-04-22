export interface Product extends Record<string, unknown> {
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

export interface ProductsListOptions {
  details: boolean;
  paginate: boolean;
  page: number;
  limit: number;
  sort?: 'code' | 'price' | 'inventory' | 'shortfall';
}

export interface ProductInventoryResponse {
  warehouse: string;
  inventory: number;
}
