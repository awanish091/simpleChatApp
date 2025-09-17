// server/routes/posts.js (unchanged logic, but ensure populate and timestamps exist)
import { Router } from "express";
import requireAuth from "../middleware/auth.js";
import Post from "../models/Post.js";

const router = Router();

router.post("/", requireAuth, async (req, res) => {
  if (!req.body.content?.trim())
    return res.status(400).json({ error: "Content required" });
  const post = await Post.create({
    user: req.userId,
    content: req.body.content,
  });
  const populated = await post.populate([
    { path: "user", select: "name email" },
  ]);
  res.json(populated);
});

router.get("/", async (req, res) => {
  const posts = await Post.find()
    .populate("user", "name email")
    .populate("comments.user", "name email")
    .sort({ createdAt: -1 });
  res.json(posts);
});

router.post("/:id/like", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Not found" });
  const already = post.likes.some((u) => u.toString() === req.userId);
  if (already)
    post.likes = post.likes.filter((u) => u.toString() !== req.userId);
  else post.likes.push(req.userId);
  await post.save();
  const populated = await Post.findById(req.params.id)
    .populate("user", "name email")
    .populate("comments.user", "name email");
  res.json(populated);
});

router.post("/:id/comment", requireAuth, async (req, res) => {
  const text = req.body.text?.trim();
  if (!text) return res.status(400).json({ error: "Text required" });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Not found" });
  post.comments.push({ user: req.userId, text });
  await post.save();
  const populated = await Post.findById(req.params.id)
    .populate("user", "name email")
    .populate("comments.user", "name email");
  res.json(populated);
});

export default router;
