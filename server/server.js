import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./models/index.js";
import auth from "./routes/auth.js";
import items from "./routes/items.js";
import claims from "./routes/claims.js";
import misc from "./routes/misc.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json());
app.get("/api/health", (_q, r) => r.json({ ok: true }));
app.use("/api/auth", auth);
app.use("/api/items", items);
app.use("/api/claims", claims);
app.use("/api", misc);
app.use((e, _q, r, _n) => {
  console.error(e);
  r.status(e.status || 500).json({ message: e.message || "Server error" });
});

async function ensureAdmin() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
  if (!email || !pw || (await User.findOne({ email }))) return;
  await User.create({
    name: "Admin",
    email,
    passwordHash: await bcrypt.hash(pw, 10),
    role: "Admin",
  });
  console.log("Admin account created:", email);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    await ensureAdmin();
    app.listen(process.env.PORT || 5000, () =>
      console.log("API running on port", process.env.PORT || 5000),
    );
  })
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  });
