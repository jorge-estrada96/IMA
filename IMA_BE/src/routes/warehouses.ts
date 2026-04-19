import { Router } from "express";
import { WarehousesController } from "../controllers/warehouses";

const router = Router();
const controller = new WarehousesController();

router.get("/", controller.getAll.bind(controller));

export default router;
