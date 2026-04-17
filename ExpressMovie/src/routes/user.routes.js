import { Router } from "express";
import { requireAuth } from "../auth.middleware.js";
import {
  getProfile,
  patchUserPreferences,
  getUserStats,
  getFavorites, addFavorite, removeFavorite,
  getWatchlist, addToWatchlist, removeFromWatchlist,
  getWatched, addWatched, removeWatched,
  getMovieSaveState,
  getMyReviews,
} from "../controllers/user.controller.js";
import {
  getCollections, createCollection,
  getCollection, updateCollection, deleteCollection,
  addMovie, removeMovie,
} from "../controllers/collection.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/stats", getUserStats);
router.get("/profile", getProfile);
router.patch("/preferences", patchUserPreferences);

router.get("/movies/:movieId/save-state", getMovieSaveState);
router.get("/reviews", getMyReviews);

router.get("/watched", getWatched);
router.post("/watched/:movieId", addWatched);
router.delete("/watched/:movieId", removeWatched);

router.get("/favorites", getFavorites);
router.post("/favorites/:movieId", addFavorite);
router.delete("/favorites/:movieId", removeFavorite);

router.get("/watchlist", getWatchlist);
router.post("/watchlist/:movieId", addToWatchlist);
router.delete("/watchlist/:movieId", removeFromWatchlist);

router.get("/collections", getCollections);
router.post("/collections", createCollection);
router.get("/collections/:id", getCollection);
router.put("/collections/:id", updateCollection);
router.delete("/collections/:id", deleteCollection);
router.post("/collections/:id/movies/:movieId", addMovie);
router.delete("/collections/:id/movies/:movieId", removeMovie);

export default router;