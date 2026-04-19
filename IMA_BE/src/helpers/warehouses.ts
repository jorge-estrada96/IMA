import { warehouseTypes } from "../types/warehouses";

export function mapWarehouseRow(row: Record<string, unknown>): warehouseTypes {
  return {
    name: String(row.LUGAR),
    description: String(row.DES_LUG),
  };
}
