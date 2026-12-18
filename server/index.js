import { resolve } from "node:path";
import { createApp } from "./app.js";
import { createStore } from "./data/store.js";

const store = createStore(resolve("server/storage/data.json"));
const { server } = createApp(store);
const port = Number(process.env.PORT || 3005);
const host = process.env.PORT ? "0.0.0.0" : "127.0.0.1";

server.listen(port, host, () => {
  console.log(`http://localhost:${port}`);
});
