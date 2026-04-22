import { Product } from "../types/products";
import { parseNum } from "../utils/numbers";

export function mapProductRow(row: Record<string, unknown>): Product {
  return {
    code: String(row.CVE_PROD ?? "").trim(),
    description: String(row.DESC_PROD ?? ""),
    units: String(row.UNI_MED ?? ""),
    price: parseNum(row.CTO_ENT) ?? 0,
    category: String(row.SUB_CSE ?? ""),
  };
}

export function mapProductDetailRow(row: Record<string, unknown>): {
  code: string;
  warehouseName: string;
  min?: number;
  max?: number;
  pr?: number;
} {
  return {
    code: String(row.CVE_PROD ?? "").trim(),
    min: parseNum(row.MIN),
    max: parseNum(row.MAX),
    pr: parseNum(row.PR),
    warehouseName: String(row.LUGAR ?? ""),
  };
}

export function mapProductInventoryRow(row: Record<string, unknown>): {
  warehouseSource: string;
  warehouseDestination: string;
  movementType: string;
  code: string;
  quantity: number;
} {
  return {
    warehouseSource: String(row.ORIG_MOV ?? "").trim(),
    warehouseDestination: String(row.DEST_MOV ?? "").trim(),
    movementType: String(row.TIPO_MOV ?? "").trim(),
    code: String(row.CVE_PROD ?? "").trim(),
    quantity: parseNum(row.CANT_PROD) ?? 0,
  };
}

export function sortByCode(products: Product[]): Product[] {
  return [...products].sort((a, b) =>
    String(a.code).localeCompare(String(b.code), undefined, { numeric: true }),
  );
}

function shortfallSortKey(shortfall: number | undefined): number {
  if (shortfall === undefined || shortfall === null || Number.isNaN(shortfall)) {
    return Number.POSITIVE_INFINITY;
  }
  return shortfall;
}

export function sortByShortfall(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const na = shortfallSortKey(a.shortfall);
    const nb = shortfallSortKey(b.shortfall);
    if (na !== nb) return na - nb;
    return String(a.code).localeCompare(String(b.code), undefined, {
      numeric: true,
    });
  });
}

export function sortByPrice(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const priceA = a.price ?? 0;
    const priceB = b.price ?? 0;
    if (priceA !== priceB) return priceB - priceA;
    return String(a.code).localeCompare(String(b.code), undefined, {
      numeric: true,
    });
  });
}

export function sortByInventory(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const invA = a.inventory ?? 0;
    const invB = b.inventory ?? 0;
    if (invA !== invB) return invB - invA;
    return String(a.code).localeCompare(String(b.code), undefined, {
      numeric: true,
    });
  });
}

export function aggregateInventoryByCode(
  rows: Record<string, unknown>[],
  warehouseNorm: string,
): Map<string, number> {
  const byCode = new Map<string, number>();

  for (const row of rows) {
    if (
      !matchesWarehouse(
        row.warehouseSource,
        row.warehouseDestination,
        warehouseNorm,
      )
    )
      continue;

    const code = String(row.code ?? "").trim();
    const cant = parseNum(row.quantity) ?? 0;
    const delta = movementDelta(
      row.movementType,
      row.warehouseDestination,
      cant,
      warehouseNorm,
    );
    byCode.set(code, (byCode.get(code) ?? 0) + delta);
  }

  return byCode;
}

function matchesWarehouse(
  source: unknown,
  destination: unknown,
  warehouseNormalized: string,
): boolean {
  return (
    String(source ?? "")
      .trim()
      .toLowerCase() === warehouseNormalized ||
    String(destination ?? "")
      .trim()
      .toLowerCase() === warehouseNormalized
  );
}

function movementDelta(
  tipoMov: unknown,
  destination: unknown,
  cant: number,
  warehouseName: string,
): number {
  const t = String(tipoMov ?? "")
    .trim()
    .toUpperCase();
  const destinationLowerCase = String(destination ?? "")
    .trim()
    .toLowerCase();

  if (t === "S" && destinationLowerCase === warehouseName) return cant;
  if (t === "E" && destinationLowerCase === warehouseName) return cant;
  if (t === "S" && destinationLowerCase !== warehouseName) return -cant;

  return 0;
}
