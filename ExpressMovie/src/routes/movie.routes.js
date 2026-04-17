import express from "express";
import { requireAuth, requireAdmin, optionalAuth } from "../auth.middleware.js";
import {
  getAllMovies,
  getHomeData,
  getMovieById,
  getMovieCast,
  createMovie,
  updateMovie,
  deleteMovie,
} from "../controllers/movie.controller.js";
import {
  getMovieReviews,
  upsertMovieReview,
  deleteMyMovieReview,
  setReviewReaction,
} from "../controllers/movieReview.controller.js";

const router = express.Router();

router.get("/home", getHomeData);
router.get("/", getAllMovies);
router.get("/:id/cast", getMovieCast);

// avis avant /:id sinon ca match pas
router.get("/:id/reviews", optionalAuth, getMovieReviews);
router.put("/:id/reviews/:reviewId/reaction", requireAuth, setReviewReaction);
router.put("/:id/reviews", requireAuth, upsertMovieReview);
router.delete("/:id/reviews", requireAuth, deleteMyMovieReview);

router.get("/:id", getMovieById);

// crud films admin
router.post("/", requireAuth, requireAdmin, createMovie);
router.put("/:id", requireAuth, requireAdmin, updateMovie);
router.delete("/:id", requireAuth, requireAdmin, deleteMovie);

export default router;
