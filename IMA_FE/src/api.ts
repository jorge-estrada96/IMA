import { API_BASE } from "./config";
import type {
  PaginatedWarehouses,
  ProductInventoryRow,
  ProductListResponse,
} from "./types";

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    let message = res.statusText;
    try {
      const err = JSON.parse(text) as { error?: string };
      if (err.error) message = err.error;142
    } catch {
      if (text) message = text;
    }
    throw new Error(message);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export function fetchWarehouses(): Promise<PaginatedWarehouses> {
  return fetch(`${API_BASE}/warehouses`).then((res) =>
    parseJson<PaginatedWarehouses>(res),
  );
}

export function fetchProductsForWarehouse(
  warehouseName: string,
  options?: { details?: boolean; sort?: 'code' | 'price' | 'inventory' | 'shortfall' },
): Promise<ProductListResponse> {
  const details = options?.details !== false;
  const params = new URLSearchParams({
    warehouse: warehouseName,
    details: details ? "true" : "false",
  });
  
  if (options?.sort) {
    params.append("sort", options.sort);
  }
  return fetch(`${API_BASE}/products?${params.toString()}`).then((res) =>
    parseJson<ProductListResponse>(res),
  );
}

export function fetchProductInventoryAllWarehouses(
  productCode: string,
): Promise<ProductInventoryRow[]> {
  const params = new URLSearchParams({ product: productCode });
  return fetch(`${API_BASE}/products/inventory?${params.toString()}`).then(
    (res) => parseJson<ProductInventoryRow[]>(res),
  );
}
