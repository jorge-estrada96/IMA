import type { Request, Response } from "express";
import { WarehousesService } from "../services/warehouses";
import type { warehouseTypes } from "../types/warehouses";
import { logger } from "../utils/logger";
import { parseListParams } from "../utils/pagination";

const SORT_FIELDS = ["name", "description"] as const;

export class WarehousesController {
  private readonly warehousesService: WarehousesService;

  constructor(warehousesService?: WarehousesService) {
    this.warehousesService = warehousesService ?? new WarehousesService();
  }

  async getAll(req: Request, res: Response) {
    try {
      const params = parseListParams<warehouseTypes>(req, SORT_FIELDS);
      const result = await this.warehousesService.list(params);

      logger.info("warehouses list succeeded", {
        total: result.pagination.total,
        page: result.pagination.page,
      });

      return res.json(result);

    } catch (error) {
      logger.error("warehouses getAll failed", { error: String(error) });
      return res.status(500).send({ error: String(error) });
    }
  }
}
