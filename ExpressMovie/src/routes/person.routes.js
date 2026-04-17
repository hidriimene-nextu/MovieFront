import express from "express";
import {
  getAllPersons,
  getPersonById,
  getPersonMovies,
} from "../controllers/person.controller.js";

const router = express.Router();

router.get("/", getAllPersons);
router.get("/:id/movies", getPersonMovies);
router.get("/:id", getPersonById);

export default router;