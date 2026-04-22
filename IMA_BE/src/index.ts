import express, { NextFunction, Request, Response } from "express";

import productsRoutes from "./routes/products";
import warehousesRoutes from "./routes/warehouses";

import { logger } from "./utils/logger";
import { BASE_FRONT_END_FOLDER, SERVER_PORT } from "./config";

const app = express();

app.use(express.json());

app.use(express.static(BASE_FRONT_END_FOLDER));

app.get(/^(?!\/api).*/, (req: Request, res: Response) => {
  res.sendFile(`${BASE_FRONT_END_FOLDER}/index.html`, { root: "." });
});

app.get("/api", (req: Request, res: Response) => {
  res.status(200).send("OK");
});

app.use("/api/warehouses", warehousesRoutes);
app.use("/api/products", productsRoutes);

app.listen(SERVER_PORT, async () => {
  logger.info("server listening", { port: SERVER_PORT });
});
