import { pool } from "../db.js";

// verif que la collection est bien a cet user
async function ownsCollection(collectionId, userId) {
  const { rows } = await pool.query(
    "SELECT id, type FROM collections WHERE id = $1 AND user_id = $2",
    [collectionId, userId]
  );
  return rows[0] ?? null;
}

// liste des collections user + compteur + 1ere affiche
export async function getCollections(req, res, next) {
  const { type } = req.query;
  try {
    const params = [req.user.sub];
    const typeFilter = type ? `AND c.type = $2` : "";
    if (type) params.push(type);

    const { rows } = await pool.query(
      `SELECT
         c.id,
         c.name,
         c.description,
         c.cover_url,
         c.type,
         c.created_at,
         COUNT(cm.movie_id)::int AS movie_count,
         (
           SELECT m.poster_path
           FROM collection_movies cm2
           JOIN movies m ON m.id = cm2.movie_id
           WHERE cm2.collection_id = c.id
           ORDER BY cm2.added_at ASC
           LIMIT 1
         ) AS first_poster
       FROM collections c
       LEFT JOIN collection_movies cm ON cm.collection_id = c.id
       WHERE c.user_id = $1 ${typeFilter}
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// creer une collection
export async function createCollection(req, res, next) {
  const { name, description, cover_url, type = "favorites" } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Le nom est obligatoire." });
  }
  if (!["favorites", "watchlist"].includes(type)) {
    return res.status(400).json({ error: "Type invalide." });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO collections (user_id, name, description, cover_url, type)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.sub, name.trim(), description || null, cover_url || null, type]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// detail collection + films dedans
export async function getCollection(req, res, next) {
  const id = parseInt(req.params.id);
  try {
    const colRes = await pool.query(
      "SELECT * FROM collections WHERE id = $1 AND user_id = $2",
      [id, req.user.sub]
    );
    if (!colRes.rows.length) {
      return res.status(404).json({ error: "Collection introuvable." });
    }
    const moviesRes = await pool.query(
      `SELECT m.*, cm.added_at
       FROM collection_movies cm
       JOIN movies m ON m.id = cm.movie_id
       WHERE cm.collection_id = $1
       ORDER BY cm.added_at DESC`,
      [id]
    );
    res.json({ ...colRes.rows[0], movies: moviesRes.rows });
  } catch (err) {
    next(err);
  }
}

// maj collection
export async function updateCollection(req, res, next) {
  const id = parseInt(req.params.id);
  const { name, description, cover_url } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Le nom est obligatoire." });
  }
  try {
    if (!(await ownsCollection(id, req.user.sub))) {
      return res.status(404).json({ error: "Collection introuvable." });
    }
    const { rows } = await pool.query(
      `UPDATE collections
       SET name = $1, description = $2, cover_url = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [name.trim(), description || null, cover_url || null, id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// suppr collection
export async function deleteCollection(req, res, next) {
  const id = parseInt(req.params.id);
  try {
    if (!(await ownsCollection(id, req.user.sub))) {
      return res.status(404).json({ error: "Collection introuvable." });
    }
    await pool.query("DELETE FROM collections WHERE id = $1", [id]);
    res.json({ message: "Collection supprimée." });
  } catch (err) {
    next(err);
  }
}

// ajoute un film dans la collection + dans favoris ou watchlist selon le type
export async function addMovie(req, res, next) {
  const collectionId = parseInt(req.params.id);
  const movieId      = parseInt(req.params.movieId);
  try {
    const col = await ownsCollection(collectionId, req.user.sub);
    if (!col) {
      return res.status(404).json({ error: "Collection introuvable." });
    }

    // ligne dans collection_movies
    await pool.query(
      `INSERT INTO collection_movies (collection_id, movie_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [collectionId, movieId]
    );

    // et aussi dans la table favoris/watchlist globale
    const targetTable = col.type === "watchlist" ? "watchlist" : "favorites";
    if (col.type === "watchlist") {
      const w = await pool.query(
        `SELECT EXISTS(SELECT 1 FROM watched_movies wm WHERE wm.user_id = $1 AND wm.movie_id = $2) AS in_watched`,
        [req.user.sub, movieId]
      );
      if (w.rows[0].in_watched) {
        return res.status(400).json({
          error:
            "Ce film est déjà dans tes films vus. Retire-le de l’historique avant de l’ajouter à une collection watchlist.",
        });
      }
    }
    await pool.query(
      `INSERT INTO ${targetTable} (user_id, movie_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [req.user.sub, movieId]
    );

    res.status(201).json({ message: "Film ajouté." });
  } catch (err) {
    next(err);
  }
}

// retire un film de la collection
export async function removeMovie(req, res, next) {
  const collectionId = parseInt(req.params.id);
  const movieId      = parseInt(req.params.movieId);
  try {
    if (!(await ownsCollection(collectionId, req.user.sub))) {
      return res.status(404).json({ error: "Collection introuvable." });
    }
    await pool.query(
      "DELETE FROM collection_movies WHERE collection_id = $1 AND movie_id = $2",
      [collectionId, movieId]
    );
    res.json({ message: "Film retiré." });
  } catch (err) {
    next(err);
  }
}
