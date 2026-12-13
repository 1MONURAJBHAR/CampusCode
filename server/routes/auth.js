import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { protect } from "../middleware/auth.js";

const r = Router();
const sign = (u) =>
  jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

r.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email || !password || password.length < 6)
      return res
        .status(400)
        .json({
          message: "Name, email and a password of 6+ characters are required",
        });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: "Email already registered" });
    const u = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: "Student",
    });
    res.status(201).json({ token: sign(u), user: out(u) });
  } catch (e) {
    next(e);
  }
});

r.post("/login", async (req, res, next) => {
  try {
    const u = await User.findOne({
      email: String(req.body.email || "").toLowerCase(),
    });
    if (
      !u ||
      !(await bcrypt.compare(String(req.body.password || ""), u.passwordHash))
    )
      return res.status(401).json({ message: "Wrong email or password" });
    res.json({ token: sign(u), user: out(u) });
  } catch (e) {
    next(e);
  }
});

r.get("/me", protect, (req, res) => res.json({ user: out(req.user) }));
export default r;
