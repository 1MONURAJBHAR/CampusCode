import { Router } from "express";
import { Item, Claim, Notification } from "../models/index.js";
import { protect, adminOnly } from "../middleware/auth.js";

const r = Router();
r.get("/notifications", protect, async (req, res, next) => {
  try {
    res.json(
      await Notification.find({ userId: req.user._id })
        .sort("-createdAt")
        .limit(50),
    );
  } catch (e) {
    next(e);
  }
});
r.patch("/notifications/read", protect, async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true },
    );
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
r.get("/admin/stats", protect, adminOnly, async (_q, res, next) => {
  try {
    const [total, lost, found, open, resolved, pendingClaims] =
      await Promise.all([
        Item.countDocuments(),
        Item.countDocuments({ type: "lost" }),
        Item.countDocuments({ type: "found" }),
        Item.countDocuments({ status: { $ne: "Resolved" } }),
        Item.countDocuments({ status: "Resolved" }),
        Claim.countDocuments({ status: "Pending" }),
      ]);
    res.json({ total, lost, found, open, resolved, pendingClaims });
  } catch (e) {
    next(e);
  }
});
export default r;
