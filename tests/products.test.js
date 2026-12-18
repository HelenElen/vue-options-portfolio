import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProduct, filterProducts } from "../server/routes/products.js";
import { createSeed } from "../server/data/seed.js";

test("Проверяет и нормализует значения формы объявления", () => {
  const product = validateProduct({
    title: " Лампа ",
    description: " Новая ",
    category: "Для дома",
    price: "1500",
    asNew: true,
  });
  assert.deepEqual(product, {
    title: "Лампа",
    description: "Новая",
    category: "Для дома",
    price: 1500,
    asNew: true,
  });
  for (const price of [0, -1, 2.5, "abc", Infinity]) {
    assert.throws(() => validateProduct({ ...product, price }), /цену/);
  }
  assert.throws(
    () => validateProduct({ ...product, category: "Неизвестно" }),
    /категорию/,
  );
  assert.throws(() => validateProduct({ ...product, title: " " }), /Название/);
});

test("Поиск, категория, владение и сортировка не изменяют исходный список", () => {
  const products = createSeed().products;
  const original = structuredClone(products);
  const filtered = filterProducts(products, {
    title: " КОЛОНКА ",
    category: "Техника",
    mine: "true",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, "p4");
  const sorted = filterProducts(products, { sort: "price-asc" });
  assert.deepEqual(
    sorted.map((item) => item.price),
    [...sorted.map((item) => item.price)].sort((a, b) => a - b),
  );
  assert.deepEqual(products, original);
});
