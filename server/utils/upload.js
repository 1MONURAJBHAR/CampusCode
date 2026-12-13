import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_r, f, cb) =>
    cb(
      f.mimetype.startsWith("image/")
        ? null
        : new Error("Only image files are allowed"),
      true,
    ),
});

export function uploadImage(file) {
  const {
    CLOUDINARY_CLOUD_NAME: n,
    CLOUDINARY_API_KEY: k,
    CLOUDINARY_API_SECRET: s,
  } = process.env;
  if (!file || !n || !k || !s) return Promise.resolve("");
  cloudinary.config({ cloud_name: n, api_key: k, api_secret: s });
  return new Promise((ok, fail) =>
    cloudinary.uploader
      .upload_stream({ folder: "lostfound" }, (e, r) =>
        e ? fail(e) : ok(r.secure_url),
      )
      .end(file.buffer),
  );
}
