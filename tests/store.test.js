import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStore } from "../server/data/store.js";

test("Сохраняет изменения и восстанавливает их при повторном открытии", () => {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-"));
  try {
    const file = join(dir, "data.json");
    const store = createStore(file);
    store.update((data) => data.products.pop());
    assert.deepEqual(createStore(file).data.products, store.data.products);
    const previous = structuredClone(store.data);
    assert.throws(() =>
      store.update((data) => {
        data.products = [];
        throw new Error("test");
      }),
    );
    assert.deepEqual(store.data, previous);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
