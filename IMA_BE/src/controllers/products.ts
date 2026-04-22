import type { Request, Response } from "express";
import { ProductsService } from "../services/products";
import { logger } from "../utils/logger";
import {
  paginationRequested,
  parseLimit,
  parsePage,
} from "../utils/pagination";
import { parseTruthyString } from "../utils/strings";

export class ProductsController {
  private readonly productsService: ProductsService;

  constructor(productsService?: ProductsService) {
    this.productsService = productsService ?? new ProductsService();
  }

  async list(req: Request, res: Response) {
    const raw =
      typeof req.query.warehouse === "string"
        ? req.query.warehouse
        : typeof req.query.warehouseName === "string"
          ? req.query.warehouseName
          : undefined;

    const warehouse = raw?.trim();

    if (!warehouse) {
      return res.status(400).json({
        error:
          "Missing warehouse query parameter (e.g. ?warehouse=... or ?warehouseName=...).",
      });
    }

    try {
      const details = parseTruthyString(
        req.query.details ?? req.query.onlyWithDetail ?? req.query.withDetail,
      );
      const paginate = paginationRequested(req);
      const page = parsePage(req.query.page);
      const limit = parseLimit(req.query.limit);
      const sort = String(req.query.sort ?? '').trim().toLowerCase();
      const validSortOptions = ['code', 'price', 'inventory', 'shortfall'];
      const sortOption = validSortOptions.includes(sort) ? (sort as 'code' | 'price' | 'inventory' | 'shortfall') : 'code';
      
      logger.info("sort parameter received", {
        rawSort: req.query.sort,
        parsedSort: sort,
        sortOption,
      });

      const result = await this.productsService.listByWarehouse(warehouse, {
        details,
        paginate,
        page,
        limit,
        sort: sortOption,
      });

      logger.info("products list succeeded", {
        warehouse: result.warehouse,
        total: result.pagination.total,
        page: result.pagination.page,
      });

      return res.json(result);
    } catch (error) {
      logger.error("products list failed", { error: String(error) });
      return res.status(500).send({ error: String(error) });
    }
  }

  async inventory(req: Request, res: Response) {
    const productCode = String(req.query.product)?.trim();

    if (!productCode) {
      return res.status(400).json({
        error: "Missing product code query parameter.",
      });
    }

    try {
      const inventory =
        await this.productsService.getInventoryByCode(productCode);

      return res.json(inventory);
    } catch (error) {
      logger.error("Inventory list failed", { error: String(error) });
      return res.status(500).send({ error: String(error) });
    }
  }
}
