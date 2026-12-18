import { randomUUID } from "node:crypto";

export function registerChat(io, store) {
  io.on("connection", (socket) => {
    socket.on("join", (name, ack) => {
      if (typeof ack !== "function") return;
      const username = typeof name === "string" ? name.trim() : "";
      if (!username || username.length > 30)
        return ack({ error: "Имя должно содержать от 1 до 30 символов" });
      socket.data.username = username;
      socket.join("chat");
      ack({ messages: store.data.messages.slice(-100) });
    });

    socket.on("message:send", (value, ack) => {
      if (typeof ack !== "function") return;
      if (!socket.data.username) return ack({ error: "Сначала войдите в чат" });
      const text = typeof value === "string" ? value.trim() : "";
      if (!text || text.length > 1000)
        return ack({ error: "Введите сообщение от 1 до 1000 символов" });
      const now = Date.now();
      if (now - (socket.data.lastSent || 0) < 400)
        return ack({ error: "Подождите немного перед отправкой" });
      socket.data.lastSent = now;
      const message = {
        id: randomUUID(),
        username: socket.data.username,
        text,
        createdAt: new Date(now).toISOString(),
        senderId: socket.id,
      };
      try {
        store.update((data) => {
          data.messages.push(message);
          data.messages = data.messages.slice(-100);
        });
        io.to("chat").emit("message:new", message);
        ack({ ok: true });
      } catch {
        ack({ error: "Не удалось сохранить сообщение" });
      }
    });

    socket.on("leave", () => {
      socket.leave("chat");
      delete socket.data.username;
    });
  });
}
