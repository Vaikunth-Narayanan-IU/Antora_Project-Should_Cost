import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { apiRouter } from "./routes/api.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.resolve(__dirname, "../../client");
const indexHtml = path.join(clientDist, "index.html");

export const app = express();

app.use(express.json());
app.use("/api", apiRouter);

if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
}

app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    res.status(404).json({ message: "Route not found" });
    return;
  }

  if (existsSync(indexHtml)) {
    res.sendFile(indexHtml);
    return;
  }

  next();
});
