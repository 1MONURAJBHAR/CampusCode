import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

export async function protect(req, res, next) {
  try {
    const t = (req.headers.authorization || "").replace("Bearer ", "");
    if (!t) return res.status(401).json({
      message: "Please log in"
    });
    const { id } = jwt.verify(t, process.env.JWT_SECRET);
    req.user = await User.findById(id).select("-passwordHash");
    if (!req.user)
      return res.status(401).json({
        message: "Account not found"
      });
    next();
  } catch {
    res.status(401).json({
      message: "Session expired, please log in again"
    });
  }
}

export const adminOnly = (req, res, next) =>
  req.user.role === "Admin"
    ? next()
    : res.status(403).json({ message: "Admin access only" });
