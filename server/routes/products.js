import { Router } from "express";
import { randomUUID } from "node:crypto";

export const categories = ["Техника", "Одежда", "Для дома", "Другое"];

export function validateProduct(body = {}) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const price =
    typeof body.price === "number" || typeof body.price === "string"
      ? Number(body.price)
      : NaN;
  if (!title || title.length > 100)
    throw new Error("Название должно содержать от 1 до 100 символов");
  if (!description || description.length > 1000)
    throw new Error("Описание должно содержать от 1 до 1000 символов");
  if (!categories.includes(body.category))
    throw new Error("Выберите категорию");
  if (!Number.isInteger(price) || price < 1 || price > 10000000)
    throw new Error("Укажите целую цену от 1 до 10 000 000 ₽");
  return {
    title,
    description,
    price,
    category: body.category,
    asNew: body.asNew === true,
  };
}

export function filterProducts(products, query) {
  const title =
    typeof query.title === "string" ? query.title.trim().toLowerCase() : "";
  const items = products.filter(
    (product) =>
      (!title || product.title.toLowerCase().includes(title)) &&
      (!query.category || product.category === query.category) &&
      (query.mine !== "true" || product.isMine),
  );

  if (query.sort === "price-asc")
    return items.sort((a, b) => a.price - b.price);
  if (query.sort === "price-desc")
    return items.sort((a, b) => b.price - a.price);
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function productRoutes(store) {
  const router = Router();

  router.get("/", (req, res) =>
    res.json(filterProducts(store.data.products, req.query)),
  );

  router.post("/", (req, res) => {
    let values;
    try {
      values = validateProduct(req.body);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    const product = {
      ...values,
      id: randomUUID(),
      isMine: true,
      createdAt: new Date().toISOString(),
    };
    store.update((data) => data.products.push(product));
    res.status(201).json(product);
  });

  router.put("/:id", (req, res) => {
    const product = store.data.products.find(
      (item) => item.id === req.params.id,
    );
    if (!product)
      return res.status(404).json({ error: "Объявление не найдено" });
    if (!product.isMine)
      return res
        .status(403)
        .json({ error: "Можно изменить только своё объявление" });
    let values;
    try {
      values = validateProduct(req.body);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    const updated = { ...product, ...values };
    store.update((data) => {
      const index = data.products.findIndex((item) => item.id === product.id);
      data.products[index] = updated;
    });
    res.json(updated);
  });

  router.delete("/:id", (req, res) => {
    const product = store.data.products.find(
      (item) => item.id === req.params.id,
    );
    if (!product)
      return res.status(404).json({ error: "Объявление не найдено" });
    if (!product.isMine)
      return res
        .status(403)
        .json({ error: "Можно удалить только своё объявление" });
    store.update((data) => {
      data.products = data.products.filter((item) => item.id !== product.id);
    });
    res.json({ id: product.id });
  });

  return router;
}
