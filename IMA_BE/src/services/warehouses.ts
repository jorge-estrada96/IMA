import { WAREHOUSES_DB_URL } from "../config";
import { mapWarehouseRow } from "../helpers/warehouses";
import { DbfService } from "../libs/dbf";
import type {
  PaginatedWarehouses,
  WarehouseListParams,
  warehouseTypes,
} from "../types/warehouses";
import { logger } from "../utils/logger";

export class WarehousesService {
  private readonly dbf: DbfService<warehouseTypes>;

  constructor() {
    this.dbf = new DbfService<warehouseTypes>(
      WAREHOUSES_DB_URL,
      mapWarehouseRow,
    );
  }

  async list(params: WarehouseListParams): Promise<PaginatedWarehouses> {
    logger.info("loading warehouses from DBF", { file: WAREHOUSES_DB_URL });
    await this.dbf.load();
    logger.info("warehouses DBF loaded");

    const qb = this.dbf.query();
    const search = params.search?.trim();

    if (search) {
      qb.search(search, ["name", "description"]);
    }

    if (params.sortBy) {
      qb.sortBy(String(params.sortBy), params.sortOrder ?? "asc");
    }

    const total = qb.count();

    if (!params.paginate) {
      return {
        data: qb.get(),
        pagination: {
          page: 1,
          limit: total,
          total,
          totalPages: 1,
        },
      };
    }

    qb.paginate(params.page, params.limit);
    const data = qb.get();

    const totalPages =
      params.limit > 0 ? Math.max(1, Math.ceil(total / params.limit)) : 1;

    return {
      data,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages,
      },
    };
  }
}
