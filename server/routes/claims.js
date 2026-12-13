import { Router } from "express";
import { Item, Claim, User, Notification } from "../models/index.js";
import { protect, adminOnly } from "../middleware/auth.js";

const r = Router();

r.post("/", protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!message || message.trim().length < 10)
      return res.status(400).json({ message: "Write at least 10 characters" });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.status === "Resolved")
      return res.status(400).json({ message: "Item already resolved" });
    if (item.userId.equals(req.user._id))
      return res
        .status(400)
        .json({ message: "You cannot claim your own report" });
    if (
      await Claim.findOne({
        itemId,
        claimantId: req.user._id,
        status: "Pending",
      })
    )
      return res
        .status(409)
        .json({ message: "You already have a pending claim on this item" });
    const claim = await Claim.create({
      itemId,
      claimantId: req.user._id,
      message: message.trim(),
    });
    item.status = "Claimed";
    await item.save();
    const admins = await User.find({ role: "Admin" });
    await Notification.insertMany(
      admins.map((a) => ({
        userId: a._id,
        message: `New claim on "${item.name}" from ${req.user.name}.`,
      })),
    );
    res.status(201).json(claim);
  } catch (e) {
    next(e);
  }
});

r.get("/mine", protect, async (req, res, next) => {
  try {
    res.json(
      await Claim.find({ claimantId: req.user._id })
        .populate("itemId", "name")
        .sort("-createdAt"),
    );
  } catch (e) {
    next(e);
  }
});

r.get("/pending", protect, adminOnly, async (_q, res, next) => {
  try {
    res.json(
      await Claim.find({ status: "Pending" })
        .populate("itemId")
        .populate("claimantId", "name email")
        .sort("createdAt"),
    );
  } catch (e) {
    next(e);
  }
});

// PATCH /api/claims/:id  { decision: "Approved" | "Rejected", reason }
r.patch("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const { decision, reason = "" } = req.body;
    if (!["Approved", "Rejected"].includes(decision))
      return res.status(400).json({ message: "Invalid decision" });
    const claim = await Claim.findById(req.params.id);
    if (!claim || claim.status !== "Pending")
      return res.status(404).json({ message: "Pending claim not found" });
    const item = await Item.findById(claim.itemId);
    claim.status = decision;
    claim.reason = reason;
    await claim.save();
    const others = await Claim.exists({ itemId: item._id, status: "Pending" });
    item.status =
      decision === "Approved" ? "Resolved" : others ? "Claimed" : "Pending";
    await item.save();
    await Notification.create({
      userId: claim.claimantId,
      message:
        decision === "Approved"
          ? `Your claim on "${item.name}" was approved. Collect it from the admin office.`
          : `Your claim on "${item.name}" was rejected.${reason ? " Reason: " + reason : ""}`,
    });
    res.json(claim);
  } catch (e) {
    next(e);
  }
});
export default r;
