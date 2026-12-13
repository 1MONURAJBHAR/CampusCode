import { Router } from "express";
import { Item, Claim } from "../models/index.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { upload, uploadImage } from "../utils/upload.js";

const r = Router();
const rx = (s) =>
  new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

// GET /api/items?q=&category=&type=&location=&date=   (public)
r.get("/", async (req, res, next) => {
  try {
    const { q, category, type, location, date } = req.query,
      f = {};
    if (q) f.$or = [{ name: rx(q) }, { description: rx(q) }];
    if (category) f.category = category;
    if (type) f.type = type;
    if (location) f.location = rx(location);
    if (date) f.date = { $gte: date };
    res.json(await Item.find(f).sort("-createdAt").limit(200));
  } catch (e) {
    next(e);
  }
});

r.get("/mine", protect, async (req, res, next) => {
  try {
    res.json(await Item.find({ userId: req.user._id }).sort("-createdAt"));
  } catch (e) {
    next(e);
  }
});

r.post("/", protect, upload.single("image"), async (req, res, next) => {
  try {
    const { type, name, category, description, date, location } = req.body;
    if (
      !["lost", "found"].includes(type) ||
      !name ||
      !category ||
      !description ||
      !date ||
      !location
    )
      return res
        .status(400)
        .json({ message: "All fields except the photo are required" });
    const imageUrl = await uploadImage(req.file);
    const item = await Item.create({
      type,
      name,
      category,
      description,
      date,
      location,
      imageUrl,
      userId: req.user._id,
      verified: req.user.role === "Admin",
    });
    res.status(201).json(item);
  } catch (e) {
    next(e);
  }
});

r.patch("/:id/verify", protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Item.findByIdAndUpdate(
        req.params.id,
        { verified: true },
        { new: true },
      ),
    );
  } catch (e) {
    next(e);
  }
});

r.delete("/:id", protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (req.user.role !== "Admin" && !item.userId.equals(req.user._id))
      return res.status(403).json({ message: "Not allowed" });
    await Promise.all([
      item.deleteOne(),
      Claim.deleteMany({ itemId: item._id }),
    ]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
export default r;
