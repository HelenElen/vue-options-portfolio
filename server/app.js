import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { resolve } from "node:path";
import { createStore } from "./data/store.js";
import { productRoutes } from "./routes/products.js";
import { eventRoutes } from "./routes/events.js";
import { socialRoutes } from "./routes/social.js";
import { registerChat } from "./chat.js";

export function createApp(store = createStore()) {
  const app = express();
  const server = createServer(app);
  const io = new Server(server, { maxHttpBufferSize: 16384 });

  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.use("/api/products", productRoutes(store));
  app.use("/api/events", eventRoutes(store));
  app.use("/api/social", socialRoutes(store));
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Маршрут не найден" }),
  );
  app.use(express.static(resolve("dist")));
  app.use((req, res) =>
    res
      .status(404)
      .send("Страница не найдена. Сначала соберите проект: npm run build"),
  );
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 400)
      return res.status(400).json({ error: "Некорректный запрос" });
    if (error.status === 413)
      return res
        .status(413)
        .json({ error: "Превышен допустимый размер запроса" });
    res.status(500).json({ error: "Ошибка сервера" });
  });

  registerChat(io, store);
  return { app, server, io };
}
