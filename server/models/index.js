import mongoose from "mongoose";
const { Schema, model } = mongoose;
const ref = (m) => ({
  type: Schema.Types.ObjectId,
  ref: m,
  required: true
});

export const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },
      passwordHash: { type: String, required: true },
      role: { type: String, enum: ["Student", "Admin"], default: "Student" },
    },
    { timestamps: true },
  ),
);

export const Item = model(
  "Item",
  new Schema(
    {
      type: { type: String, enum: ["lost", "found"], required: true },
      name: { type: String, required: true, trim: true, maxlength: 80 },
      category: { type: String, required: true },
      description: { type: String, required: true, maxlength: 400 },
      date: { type: String, required: true },
      location: { type: String, required: true, maxlength: 80 },
      imageUrl: { type: String, default: "" },
      status: {
        type: String,
        enum: ["Pending", "Claimed", "Resolved"],
        default: "Pending",
      },
      verified: { type: Boolean, default: false },
      userId: ref("User"),
    },
    { timestamps: true },
  ),
);

export const Claim = model(
  "Claim",
  new Schema(
    {
      itemId: ref("Item"),
      claimantId: ref("User"),
      message: { type: String, required: true, maxlength: 400 },
      status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
      },
      reason: { type: String, default: "" },
    },
    { timestamps: true },
  ),
);

export const Notification = model(
  "Notification",
  new Schema(
    {
      userId: ref("User"),
      message: { type: String, required: true },
      isRead: { type: Boolean, default: false },
    },
    { timestamps: true },
  ),
);
