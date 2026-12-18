import { Router } from "express";

export function filterEvents(events, { from, to } = {}, now = Date.now()) {
  const start = from ? Date.parse(from + "T00:00:00Z") : now;
  const end = to ? Date.parse(to + "T23:59:59.999Z") : Infinity;

  if (Number.isNaN(start) || Number.isNaN(end) || start > end) {
    throw new Error("Некорректный диапазон дат");
  }

  return events
    .filter(
      (event) =>
        Date.parse(event.date) >= start && Date.parse(event.date) <= end,
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function eventRoutes(store) {
  const router = Router();

  router.get("/", (req, res) => {
    try {
      res.json(filterEvents(store.data.events, req.query));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  router.post("/:id/register", (req, res) => {
    const event = store.data.events.find((item) => item.id === req.params.id);
    if (!event) return res.status(404).json({ error: "Событие не найдено" });
    if (Date.parse(event.date) <= Date.now())
      return res.status(409).json({ error: "Событие уже началось" });
    if (event.ticketsCount === 0)
      return res.status(409).json({ error: "Свободных мест больше нет" });

    const updated = store.update((data) => {
      const item = data.events.find((event) => event.id === req.params.id);
      item.ticketsCount--;
      return item;
    });

    res.json(updated);
  });

  return router;
}
