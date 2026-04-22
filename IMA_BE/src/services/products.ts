import {
  PRODUCTS_DB_URL,
  PRODUCTS_DETAILS_DB_URL,
  PRODUCTS_INVENTORY_DB_URL,
  WAREHOUSES_DB_URL,
} from "../config";
import {
  aggregateInventoryByCode,
  mapProductDetailRow,
  mapProductInventoryRow,
  mapProductRow,
  sortByCode,
  sortByShortfall,
  sortByPrice,
  sortByInventory,
} from "../helpers/products";
import { DbfService } from "../libs/dbf";
import { logger } from "../utils/logger";
import { isSameString } from "../utils/strings";

import type {
  Product,
  ProductInventoryResponse,
  ProductListResponse,
  ProductsListOptions,
} from "../types/products";
import { mapWarehouseRow } from "../helpers/warehouses";
import { parseNum } from "../utils/numbers";

const FIVE_MIN_MS = 300000;

export class ProductsService {
  private readonly productsDbf = new DbfService<Product>(
    PRODUCTS_DB_URL,
    mapProductRow,
  );
  private readonly detailsDbf = new DbfService(
    PRODUCTS_DETAILS_DB_URL,
    mapProductDetailRow,
  );
  private readonly inventoryDbf = new DbfService(
    PRODUCTS_INVENTORY_DB_URL,
    mapProductInventoryRow,
  );
  private readonly warehousesDbf = new DbfService(
    WAREHOUSES_DB_URL,
    mapWarehouseRow,
  );
  private lastDataSync: string;

  constructor() {
    this.initSyncData();
  }

  initSyncData() {
    this.loadData();
    setInterval(() => {
      this.loadData();
    }, FIVE_MIN_MS);
  }

  async loadData() {
    logger.info("Loading newest inventory");
    await this.inventoryDbf.load();
    await this.productsDbf.load();
    await this.detailsDbf.load();
    this.lastDataSync = new Date().toUTCString();
    logger.info("Inventory synced successfully at " + this.lastDataSync);
  }

  async listByWarehouse(
    warehouseName: string,
    options: ProductsListOptions,
  ): Promise<ProductListResponse> {
    const warehouseNorm = warehouseName.trim().toLowerCase();
    const { details, paginate, page, limit, sort } = options;

    logger.info("loading products", {
      products: PRODUCTS_DB_URL,
      warehouse: warehouseNorm,
      details,
      paginate,
      page,
      limit,
      sort,
    });

    let merged: Product[];

    if (!details) {
      merged = sortByCode(this.productsDbf.getAll());
    } else {
      logger.info("loading product details + inventory DBFs");

      const invByCode = aggregateInventoryByCode(
        this.inventoryDbf.getAll(),
        warehouseNorm,
      );

      const detailRows = this.detailsDbf
        .getAll()
        .filter((detail) => isSameString(detail.warehouseName, warehouseNorm));

      const qb = this.productsDbf.query();
      merged = qb.join(detailRows, "code", "code").get();

      merged = merged.map((p) => {
        const inventory = parseNum(invByCode.get(p.code) ?? 0, 0);
        const min = p.min;
        const shortfall =
          min !== undefined && min !== null ? inventory - min : undefined;
        return { ...p, inventory, shortfall: parseNum(shortfall, 0) };
      });


      switch (sort) {
        case 'price':
          merged = sortByPrice(merged);
          break;
        case 'inventory':
          merged = sortByInventory(merged);
          break;
        case 'shortfall':
          merged = sortByShortfall(merged);
          break;
        case 'code':
        default:
          merged = sortByCode(merged);
          break;
      }
    }

    const total = merged.length;

    if (!paginate) {
      logger.info("products list ready", {
        warehouse: warehouseNorm,
        total,
        details,
      });

      return {
        warehouse: warehouseName.trim(),
        data: merged,
        lastSync: this.lastDataSync,
        pagination: {
          page: 1,
          limit: total,
          total,
          totalPages: 1,
        },
      };
    }

    const totalPages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;
    const start = (page - 1) * limit;
    const pageRows = merged.slice(start, start + limit);

    logger.info("products list ready", {
      warehouse: warehouseNorm,
      total,
      page,
      limit,
      details,
    });

    return {
      warehouse: warehouseName.trim(),
      data: pageRows,
      lastSync: this.lastDataSync,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getInventoryByCode(
    productCode: string,
  ): Promise<ProductInventoryResponse[]> {
    await this.warehousesDbf.load();

    const warehouses = this.warehousesDbf.getAll();
    const productInventory = this.inventoryDbf
      .getAll()
      .filter(({ code }) => isSameString(productCode, code));
    const result: ProductInventoryResponse[] = [];
    for (const warehouse of warehouses) {
      const warehouseName = warehouse.name.trim().toLowerCase();
      const inventory = aggregateInventoryByCode(
        productInventory,
        warehouseName,
      );

      result.push({
        warehouse: warehouse.name,
        inventory: inventory.get(productCode) ?? 0,
      });
    }

    return result;
  }
}
