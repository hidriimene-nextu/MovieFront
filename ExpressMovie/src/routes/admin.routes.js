import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { requireAuth, requireAdmin } from "../auth.middleware.js";
import {
  createMovieAdmin,
  updateMovieAdmin,
  deleteMovieAdmin,
  getMovieGenres,
  createGenreAdmin,
  updateGenreAdmin,
  deleteGenreAdmin,
  getAdminStats,
} from "../controllers/admin.controller.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const uploadDir = path.join(__dirname, "../../uploads/posters");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename:    (_req, file, cb) => {
    const ext    = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Seules les images sont acceptées"));
  },
});

function withUpload(handler) {
  return [
    (req, res, next) => {
      upload.fields([
        { name: "poster",   maxCount: 1 },
        { name: "backdrop", maxCount: 1 },
      ])(req, res, (err) => {
        if (err instanceof multer.MulterError) {
          return res.status(400).json({ error: `Erreur upload: ${err.message}` });
        }
        if (err) return res.status(400).json({ error: err.message });
        next();
      });
    },
    handler,
  ];
}

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/stats", getAdminStats);

// films
router.post(   "/movies",         ...withUpload(createMovieAdmin));
router.put(    "/movies/:id",     ...withUpload(updateMovieAdmin));
router.delete( "/movies/:id",     deleteMovieAdmin);
router.get(    "/movies/:id/genres", getMovieGenres);

// genres
router.post(   "/genres",     createGenreAdmin);
router.put(    "/genres/:id", updateGenreAdmin);
router.delete( "/genres/:id", deleteGenreAdmin);

export default router;
