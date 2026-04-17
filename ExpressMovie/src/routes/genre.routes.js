import express from "express";
import {
  getAllGenres,
  getGenreById,
  getGenreMovies,
} from "../controllers/genre.controller.js";

const router = express.Router();

router.get("/:id/movies", getGenreMovies);
router.get("/:id", getGenreById);
router.get("/", getAllGenres);

export default router;