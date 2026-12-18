import { test } from "node:test";
import assert from "node:assert/strict";
import { filterEvents } from "../server/routes/events.js";

const events = [
  { id: "a", date: "2027-01-03T23:59:59.999Z" },
  { id: "b", date: "2027-01-01T10:00:00.000Z" },
  { id: "c", date: "2027-01-04T00:00:00.000Z" },
];

test("Включает всю конечную дату и сортирует события", () => {
  assert.deepEqual(
    filterEvents(events, { from: "2027-01-01", to: "2027-01-03" }).map(
      (event) => event.id,
    ),
    ["b", "a"],
  );
});

test("Отбрасывает прошедшие события и неверный диапазон", () => {
  assert.deepEqual(
    filterEvents(events, {}, Date.parse("2027-01-02")).map((event) => event.id),
    ["a", "c"],
  );
  assert.throws(
    () => filterEvents(events, { from: "2027-02-01", to: "2027-01-01" }),
    /диапазон/,
  );
});
