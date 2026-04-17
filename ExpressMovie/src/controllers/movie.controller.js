import { pool } from "../db.js";

// home : un gros film + lignes par genre
export async function getHomeData(req, res) {
  try {
    // hero : un film avec fond
    const featuredResult = await pool.query(`
      SELECT *
      FROM movies
      WHERE backdrop_path IS NOT NULL
        AND poster_path IS NOT NULL
        AND vote_average IS NOT NULL
        AND overview IS NOT NULL
      ORDER BY vote_average DESC NULLS LAST, release_date DESC NULLS LAST
      LIMIT 1
    `);

    const featured = featuredResult.rows[0] || null;

    // 12 films max par genre en une requete
    const rowsResult = await pool.query(`
      SELECT genre_id, genre_name, id, title, poster_path,
             release_date, vote_average
      FROM (
        SELECT
          g.id   AS genre_id,
          g.name AS genre_name,
          m.id, m.title, m.poster_path, m.release_date, m.vote_average,
          ROW_NUMBER() OVER (
            PARTITION BY g.id
            ORDER BY m.vote_average DESC NULLS LAST
          ) AS rn
        FROM genres g
        JOIN movie_genres mg ON mg.genre_id = g.id
        JOIN movies m ON m.id = mg.movie_id
        WHERE m.poster_path IS NOT NULL
      ) sub
      WHERE rn <= 12
      ORDER BY genre_name ASC, rn ASC
    `);

    // on regroupe par genre_id
    const rowsMap = new Map();
    for (const row of rowsResult.rows) {
      if (!rowsMap.has(row.genre_id)) {
        rowsMap.set(row.genre_id, { id: row.genre_id, name: row.genre_name, movies: [] });
      }
      rowsMap.get(row.genre_id).movies.push({
        id: row.id,
        title: row.title,
        poster_path: row.poster_path,
        release_date: row.release_date,
        vote_average: row.vote_average,
      });
    }

    res.json({ featured, rows: [...rowsMap.values()] });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// catalogue avec filtres + pagination
export async function getAllMovies(req, res) {
  try {
    const {
      search = "",
      genre,
      minRating = 0,
      sortBy = "release_date",
      order = "desc",
      limit = 20,
      page = 1,
    } = req.query;

    const ALLOWED_SORT = ["release_date", "vote_average", "title", "vote_count", "id"];
    const safeSortBy = ALLOWED_SORT.includes(sortBy) ? sortBy : "release_date";
    const safeOrder = order === "asc" ? "ASC" : "DESC";
    const hasSearch = Boolean(String(search).trim());
    const maxLimit = hasSearch ? 5000 : 100;
    const safeLimit = Math.min(Math.max(parseInt(limit) || 20, 1), maxLimit);
    const safePage = Math.max(parseInt(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;
    const minRatingNum = parseFloat(minRating) || 0;

    const params = [];
    const conditions = [];

    if (search.trim()) {
      params.push(`%${search.trim().toLowerCase()}%`);
      conditions.push(`lower(m.title) ILIKE $${params.length}`);
    }

    if (minRatingNum > 0) {
      params.push(minRatingNum);
      conditions.push(`m.vote_average >= $${params.length}`);
    }

    const needsGenreJoin = Boolean(genre);
    if (needsGenreJoin) {
      const genreId = parseInt(genre);
      if (!Number.isFinite(genreId)) {
        return res.status(400).json({ error: "Invalid genre id" });
      }
      params.push(genreId);
      conditions.push(`mg.genre_id = $${params.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const joinClause = needsGenreJoin
      ? "JOIN movie_genres mg ON mg.movie_id = m.id"
      : "";

    params.push(safeLimit, offset);
    const limitParam = `$${params.length - 1}`;
    const offsetParam = `$${params.length}`;

    const sql = `
      SELECT DISTINCT m.*, COUNT(*) OVER() AS total_count
      FROM movies m
      ${joinClause}
      ${whereClause}
      ORDER BY m.${safeSortBy} ${safeOrder} NULLS LAST
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;

    const result = await pool.query(sql, params);

    const total = result.rows.length > 0 ? parseInt(result.rows[0].total_count) : 0;
    const movies = result.rows.map(({ total_count, ...movie }) => movie);

    res.json({ movies, total, page: safePage, limit: safeLimit });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// casting film
export async function getMovieCast(req, res) {
  const id = parseInt(req.params.id);

  try {
    const result = await pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.profile_path,
        ma.character_name,
        ma.cast_order
      FROM movie_actors ma
      JOIN persons p ON p.id = ma.person_id
      WHERE ma.movie_id = $1
      ORDER BY ma.cast_order ASC NULLS LAST
      LIMIT 20
      `,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// detail film + genres
export async function getMovieById(req, res) {
  const id = parseInt(req.params.id);

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM movies
      WHERE id = $1
      `,
      [id]
    );

    if (!result.rows.length) {
      return res.sendStatus(404);
    }

    const row = result.rows[0];
    const { similar_tmdb_ids: _dropSimilar, ...movieRow } = row;

    const genresResult = await pool.query(
      `
      SELECT g.id, g.name
      FROM genres g
      INNER JOIN movie_genres mg ON mg.genre_id = g.id
      WHERE mg.movie_id = $1
      ORDER BY g.name ASC
      `,
      [id]
    );

    res.json({
      ...movieRow,
      genres: genresResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// creer film (admin)
export async function createMovie(req, res) {
  const {
    title,
    overview,
    release_date,
    runtime,
    vote_average,
  } = req.body;

  try {
    const result = await pool.query(
      `
      INSERT INTO movies
      (title, overview, release_date, runtime, vote_average)
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [title, overview, release_date, runtime, vote_average]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// PUT /movies/:id
export async function updateMovie(req, res) {
  const id = parseInt(req.params.id);

  const {
    title,
    overview,
    release_date,
    runtime,
    vote_average,
  } = req.body;

  try {
    const result = await pool.query(
      `
      UPDATE movies
      SET
        title=$1,
        overview=$2,
        release_date=$3,
        runtime=$4,
        vote_average=$5
      WHERE id=$6
      RETURNING *
      `,
      [title, overview, release_date, runtime, vote_average, id]
    );

    if (!result.rows.length) {
      return res.sendStatus(404);
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// suppr film
export async function deleteMovie(req, res) {
  const id = parseInt(req.params.id);

  try {
    const result = await pool.query(
      `
      DELETE FROM movies
      WHERE id=$1
      RETURNING *
      `,
      [id]
    );

    if (!result.rows.length) {
      return res.sendStatus(404);
    }

    res.json({ message: `Movie ${id} deleted` });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}