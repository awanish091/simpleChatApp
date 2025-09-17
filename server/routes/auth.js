// server/routes/auth.js
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const signToken = (id) =>
  jwt.sign({ sub: id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

router.get("/me", async (req, res) => {
  try {
    const token = req.cookies?.[process.env.COOKIE_NAME];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: "Unauthorized" });
    res.json(publicUser(user));
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
});

router.post("/register", async (req, res) => {
  const { name = "", email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Missing email or password" });
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: "Email in use" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  const token = signToken(user._id);
  res.cookie(process.env.COOKIE_NAME, token, cookieOpts);
  res.json(publicUser(user));
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = signToken(user._id);
  res.cookie(process.env.COOKIE_NAME, token, cookieOpts);
  res.json(publicUser(user));
});

router.post("/logout", (req, res) => {
  res.clearCookie(process.env.COOKIE_NAME, cookieOpts);
  res.json({ ok: true });
});

export default router;
