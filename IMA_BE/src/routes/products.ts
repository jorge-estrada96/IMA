import { Router } from "express";
import { ProductsController } from "../controllers/products";

const router = Router();
const controller = new ProductsController();

router.get("/", controller.list.bind(controller));
router.get("/inventory", controller.inventory.bind(controller));

export default router;
