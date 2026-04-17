import { pool } from "../db.js";

function parseIdParam(raw) {
  const id = Number.parseInt(String(raw), 10);
  return Number.isFinite(id) ? id : null;
}

export async function getAllGenres(req, res) {
  try {
    const result = await pool.query(`
      SELECT *
      FROM genres
      ORDER BY name
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

export async function getGenreById(req, res) {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM genres
      WHERE id = $1 OR tmdb_id = $1
      LIMIT 1
      `,
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Genre not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}


export async function getGenreMovies(req, res) {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const result = await pool.query(
      `
      SELECT m.*
      FROM movies m
      JOIN movie_genres mg ON mg.movie_id = m.id
      WHERE mg.genre_id IN (
        SELECT g.id FROM genres g WHERE g.id = $1 OR g.tmdb_id = $1
      )
      ORDER BY m.release_date DESC NULLS LAST, m.id ASC
      `,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}