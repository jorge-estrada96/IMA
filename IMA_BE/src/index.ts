import express, { NextFunction, Request, Response } from "express";

import productsRoutes from "./routes/products";
import warehousesRoutes from "./routes/warehouses";

import { logger } from "./utils/logger";

const app = express();
const port = 3000;

app.use(express.json());

app.use((req: Request, _res: Response, next: NextFunction) => {
  next();
});

app.use(express.static("public"));

app.get("/api", (req: Request, res: Response) => {
  res.status(200).send("OK");
});

app.use("/api/warehouses", warehousesRoutes);
app.use("/api/products", productsRoutes);

app.listen(port, async () => {
  logger.info("server listening", { port });
});
