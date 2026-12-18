import { Router } from "express";
import { randomUUID } from "node:crypto";

const currentUserId = "u1";

function withAuthors(data, posts) {
  return posts
    .map((post) => ({
      ...post,
      author: data.users.find((user) => user.id === post.authorId),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function socialRoutes(store) {
  const router = Router();

  router.get("/users", (req, res) =>
    res.json(store.data.users.filter((user) => user.id !== currentUserId)),
  );

  router.get("/users/:username", (req, res) => {
    const user = store.data.users.find(
      (item) => item.username === req.params.username,
    );
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    res.json({
      user,
      posts: withAuthors(
        store.data,
        store.data.posts.filter((post) => post.authorId === user.id),
      ),
      isCurrentUser: user.id === currentUserId,
    });
  });

  router.get("/feed", (req, res) =>
    res.json(withAuthors(store.data, store.data.posts)),
  );

  router.post("/posts", (req, res) => {
    const content =
      typeof req.body?.content === "string" ? req.body.content.trim() : "";
    if (!content || content.length > 1500)
      return res
        .status(400)
        .json({ error: "Введите текст от 1 до 1500 символов" });

    const post = {
      id: randomUUID(),
      authorId: currentUserId,
      content,
      createdAt: new Date().toISOString(),
    };
    store.update((data) => data.posts.push(post));
    res.status(201).json(withAuthors(store.data, [post])[0]);
  });

  router.delete("/posts/:id", (req, res) => {
    const post = store.data.posts.find((item) => item.id === req.params.id);
    if (!post) return res.status(404).json({ error: "Публикация не найдена" });
    if (post.authorId !== currentUserId)
      return res
        .status(403)
        .json({ error: "Можно удалить только свою публикацию" });
    store.update((data) => {
      data.posts = data.posts.filter((item) => item.id !== post.id);
    });
    res.json({ id: post.id });
  });

  return router;
}
