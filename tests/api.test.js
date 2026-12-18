import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { io as connect } from "socket.io-client";
import { createApp } from "../server/app.js";
import { createStore } from "../server/data/store.js";

const store = createStore();
const { server, io } = createApp(store);
let base;

before(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  await new Promise((resolve) => io.close(resolve));
});

async function request(path, method = "GET", body) {
  const response = await fetch(base + "/api" + path, {
    method,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, data: await response.json() };
}

test("CRUD объявлений и запрет изменений чужих записей", async () => {
  const product = {
    title: "Стол",
    description: "Деревянный",
    category: "Для дома",
    price: 3000,
    asNew: false,
  };
  const created = await request("/products", "POST", product);
  assert.equal(created.status, 201);
  const id = created.data.id;
  assert.equal(
    (await request("/products?title=стол&mine=true")).data[0].id,
    id,
  );
  assert.equal(
    (await request("/products/" + id, "PUT", { ...product, price: 3500 })).data
      .price,
    3500,
  );
  assert.equal((await request("/products/p1", "DELETE")).status, 403);
  assert.equal((await request("/products/p1", "PUT", product)).status, 403);
  assert.equal((await request("/products/" + id, "DELETE")).status, 200);
  assert.equal((await request("/products/" + id, "DELETE")).status, 404);
  assert.equal(
    (await request("/products", "POST", { ...product, price: -1 })).status,
    400,
  );
});

test("Бронирование последнего места не допускает отрицательного остатка", async () => {
  store.update((data) => {
    data.events[0].ticketsCount = 1;
  });
  const results = await Promise.all([
    request("/events/e1/register", "POST"),
    request("/events/e1/register", "POST"),
  ]);
  assert.deepEqual(results.map((item) => item.status).sort(), [200, 409]);
  assert.equal(store.data.events[0].ticketsCount, 0);
  assert.equal(
    (await request("/events/not-found/register", "POST")).status,
    404,
  );
});

test("Профили, лента и создание и удаление своих публикаций", async () => {
  assert.equal((await request("/social/users/demo")).data.isCurrentUser, true);
  assert.equal((await request("/social/users/mira")).data.isCurrentUser, false);
  assert.equal((await request("/social/users/unknown")).status, 404);
  const result = await request("/social/posts", "POST", {
    content: "Проверка публикации",
  });
  assert.equal(result.status, 201);
  assert.equal((await request("/social/feed")).data[0].id, result.data.id);
  assert.equal((await request("/social/posts/post1", "DELETE")).status, 403);
  assert.equal(
    (await request("/social/posts/" + result.data.id, "DELETE")).status,
    200,
  );
  assert.equal(
    (await request("/social/posts", "POST", { content: " " })).status,
    400,
  );
});

test("Сообщение доставляется двум клиентам и сохраняется в истории", async () => {
  const first = connect(base, { forceNew: true, transports: ["websocket"] });
  const second = connect(base, { forceNew: true, transports: ["websocket"] });
  try {
    await Promise.all([once(first, "connect"), once(second, "connect")]);
    assert.ok(
      (await first.timeout(2000).emitWithAck("message:send", "Без входа"))
        .error,
    );
    await first.timeout(2000).emitWithAck("join", "Алекс");
    await second.timeout(2000).emitWithAck("join", "Мира");
    const received = once(second, "message:new");
    assert.deepEqual(
      await first.timeout(2000).emitWithAck("message:send", "Привет"),
      { ok: true },
    );
    const [message] = await received;
    assert.equal(message.text, "Привет");
    assert.equal(message.username, "Алекс");
    const history = await second.timeout(2000).emitWithAck("join", "Мира");
    assert.equal(history.messages.at(-1).id, message.id);
  } finally {
    first.disconnect();
    second.disconnect();
  }
});
