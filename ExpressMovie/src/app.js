import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.routes.js";
import genreRoutes from "./routes/genre.routes.js";
import movieRoutes from "./routes/movie.routes.js";
import personRoutes from "./routes/person.routes.js";
import userRoutes from "./routes/user.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  })
);

// dossier uploads en statique
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({ message: "API Fil Rouge opérationnelle" });
});

app.get("/api", (req, res) => {
  res.json({ message: "API Fil Rouge opérationnelle" });
});

// tout lapi est sous /api pour pas taper le router du front
app.use("/api/auth", authRoutes);
app.use("/api/genres", genreRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/persons", personRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);



app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  const status = Number.isInteger(err?.status) ? err.status : 500;
  const message = status === 500 ? "Internal server error" : err?.message;
  res.status(status).json({ error: message });
});

export default app;
