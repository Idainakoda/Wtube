import multer from "multer";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const middlewareDirectory = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.resolve(middlewareDirectory, "../../public/temp");

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory)
  },
  filename: function (req, file, cb) {
    
    cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
  }
})

const allowedTypes = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime|x-matroska)|application\/octet-stream)$/;

export const upload = multer({
    storage,
    limits: { fileSize: 1024 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const imageField = ["avatar", "coverImage", "thumbnail"].includes(file.fieldname);
        const videoField = file.fieldname === "videoFile";
        const matchesField = imageField ? file.mimetype.startsWith("image/") : videoField ? file.mimetype.startsWith("video/") : allowedTypes.test(file.mimetype);
        if (allowedTypes.test(file.mimetype) && matchesField) return cb(null, true);
        const error = new Error("Unsupported upload type");
        error.statusCode = 400;
        cb(error);
    },
});
