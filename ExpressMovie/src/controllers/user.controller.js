import { pool } from "../db.js";

// morceau sql pour filtrer les vus par periode
function watchedPeriodFilter(period) {
  const p = period === "year" || period === "30d" ? period : "all";
  if (p === "all") {
    return {
      sql: "",
      label: "all",
    };
  }
  if (p === "year") {
    return {
      sql: ` AND w.watched_at >= date_trunc('year', CURRENT_TIMESTAMP)
             AND w.watched_at < date_trunc('year', CURRENT_TIMESTAMP) + interval '1 year'`,
      label: "year",
    };
  }
  return {
    sql: ` AND w.watched_at >= (CURRENT_TIMESTAMP - interval '30 days')`,
    label: "30d",
  };
}

// GET /users/stats — agrégats sur les films vus
export async function getUserStats(req, res, next) {
  const raw = req.query?.period;
  const period = raw === "year" || raw === "30d" ? raw : "all";
  const { sql: periodSql, label: periodLabel } = watchedPeriodFilter(period);
  const userId = req.user.sub;

  try {
    const totalsQuery = `
      SELECT
        COUNT(*)::int AS total_watched,
        COALESCE(SUM(m.runtime), 0)::bigint AS total_runtime_minutes,
        COUNT(*) FILTER (WHERE m.runtime IS NULL)::int AS unknown_runtime_count
      FROM watched_movies w
      JOIN movies m ON m.id = w.movie_id
      WHERE w.user_id = $1 ${periodSql}
    `;

    const genresQuery = `
      SELECT g.id, g.name, COUNT(*)::int AS cnt
      FROM watched_movies w
      JOIN movie_genres mg ON mg.movie_id = w.movie_id
      JOIN genres g ON g.id = mg.genre_id
      WHERE w.user_id = $1 ${periodSql}
      GROUP BY g.id, g.name
      ORDER BY cnt DESC
      LIMIT 5
    `;

    const longestQuery = `
      SELECT m.id, m.title, m.runtime, m.poster_path
      FROM watched_movies w
      JOIN movies m ON m.id = w.movie_id
      WHERE w.user_id = $1 ${periodSql} AND m.runtime IS NOT NULL
      ORDER BY m.runtime DESC NULLS LAST
      LIMIT 1
    `;

    const shortestQuery = `
      SELECT m.id, m.title, m.runtime, m.poster_path
      FROM watched_movies w
      JOIN movies m ON m.id = w.movie_id
      WHERE w.user_id = $1 ${periodSql} AND m.runtime IS NOT NULL
      ORDER BY m.runtime ASC NULLS LAST
      LIMIT 1
    `;

    let timelineQuery;

    if (period === "30d") {
      timelineQuery = `
        SELECT to_char(date_trunc('day', w.watched_at), 'YYYY-MM-DD') AS bucket, COUNT(*)::int AS count
        FROM watched_movies w
        WHERE w.user_id = $1 ${periodSql}
        GROUP BY date_trunc('day', w.watched_at)
        ORDER BY bucket ASC
      `;
    } else if (period === "year") {
      timelineQuery = `
        SELECT to_char(date_trunc('month', w.watched_at), 'YYYY-MM') AS bucket, COUNT(*)::int AS count
        FROM watched_movies w
        WHERE w.user_id = $1 ${periodSql}
        GROUP BY date_trunc('month', w.watched_at)
        ORDER BY bucket ASC
      `;
    } else {
      timelineQuery = `
        SELECT to_char(date_trunc('month', w.watched_at), 'YYYY-MM') AS bucket, COUNT(*)::int AS count
        FROM watched_movies w
        WHERE w.user_id = $1
          AND w.watched_at >= (CURRENT_TIMESTAMP - interval '12 months')
        GROUP BY date_trunc('month', w.watched_at)
        ORDER BY bucket ASC
      `;
    }

    const [
      totalsRes,
      genresRes,
      longestRes,
      shortestRes,
      timelineRes,
    ] = await Promise.all([
      pool.query(totalsQuery, [userId]),
      pool.query(genresQuery, [userId]),
      pool.query(longestQuery, [userId]),
      pool.query(shortestQuery, [userId]),
      pool.query(timelineQuery, [userId]),
    ]);

    const totals = totalsRes.rows[0] || {};
    const totalWatched = Number(totals.total_watched) || 0;
    const totalRuntimeMinutes = Number(totals.total_runtime_minutes) || 0;
    const unknownRuntimeCount = Number(totals.unknown_runtime_count) || 0;

    const genreRows = genresRes.rows;
    const genreSum = genreRows.reduce((s, r) => s + Number(r.cnt), 0);
    const topGenres = genreRows.map((r) => ({
      id: r.id,
      name: r.name,
      count: Number(r.cnt),
      percent: genreSum > 0 ? Math.round((Number(r.cnt) * 1000) / genreSum) / 10 : 0,
    }));

    const byMonth = timelineRes.rows.map((r) => ({
      bucket: r.bucket,
      count: Number(r.count),
    }));

    const mapMovie = (row) =>
      row?.id
        ? {
            id: row.id,
            title: row.title,
            runtime: row.runtime != null ? Number(row.runtime) : null,
            poster_path: row.poster_path,
          }
        : null;

    res.json({
      period: periodLabel,
      totalWatched,
      totalRuntimeMinutes,
      unknownRuntimeCount,
      topGenres,
      byMonth,
      longest: mapMovie(longestRes.rows[0]),
      shortest: mapMovie(shortestRes.rows[0]),
    });
  } catch (err) {
    next(err);
  }
}

// profil

export async function getProfile(req, res, next) {
  try {
    const { rows } = await pool.query(
      "SELECT id, username, email, accent_hex, created_at FROM users WHERE id = $1",
      [req.user.sub]
    );
    if (!rows.length) return res.status(404).json({ error: "Utilisateur introuvable." });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// couleur accent (#hex)
export async function patchUserPreferences(req, res, next) {
  try {
    const { accent_hex } = req.body || {};

    if (accent_hex === undefined) {
      return res.status(400).json({ error: "accent_hex est requis (#RRGGBB)" });
    }
    if (typeof accent_hex !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(accent_hex.trim())) {
      return res.status(400).json({ error: "accent_hex doit être une couleur #RRGGBB" });
    }

    const trimmed = accent_hex.trim();

    const { rows } = await pool.query(
      `
      UPDATE users SET accent_hex = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, email, username, role, accent_hex, created_at
      `,
      [trimmed, req.user.sub]
    );
    if (!rows.length) return res.status(404).json({ error: "Utilisateur introuvable." });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// favoris

export async function getFavorites(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT m.* FROM movies m
       JOIN favorites f ON f.movie_id = m.id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [req.user.sub]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

// ajout favori
export async function addFavorite(req, res, next) {
  const movieId = parseInt(req.params.movieId);
  try {
    await pool.query(
      `INSERT INTO favorites (user_id, movie_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [req.user.sub, movieId]
    );
    res.status(201).json({ message: "Added to favorites" });
  } catch (err) {
    next(err);
  }
}

// suppr favori
export async function removeFavorite(req, res, next) {
  const movieId = parseInt(req.params.movieId);
  try {
    const result = await pool.query(
      `DELETE FROM favorites WHERE user_id = $1 AND movie_id = $2 RETURNING *`,
      [req.user.sub, movieId]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Not in favorites" });
    res.json({ message: "Removed from favorites" });
  } catch (err) {
    next(err);
  }
}

// watchlist

export async function getWatchlist(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT m.* FROM movies m
       JOIN watchlist w ON w.movie_id = m.id
       WHERE w.user_id = $1
       ORDER BY w.created_at DESC`,
      [req.user.sub]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

// ajout watchlist (bloque si deja vu)
export async function addToWatchlist(req, res, next) {
  const movieId = parseInt(req.params.movieId, 10);
  if (Number.isNaN(movieId)) return res.status(400).json({ error: "Identifiant de film invalide." });
  try {
    const { rows } = await pool.query(
      `SELECT EXISTS(SELECT 1 FROM watched_movies wm WHERE wm.user_id = $1 AND wm.movie_id = $2) AS in_watched`,
      [req.user.sub, movieId]
    );
    if (rows[0].in_watched) {
      return res.status(400).json({
        error:
          "Ce film est déjà dans tes films vus. Retire-le de l’historique pour l’ajouter à ta watchlist.",
      });
    }
    await pool.query(
      `INSERT INTO watchlist (user_id, movie_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [req.user.sub, movieId]
    );
    res.status(201).json({ message: "Added to watchlist" });
  } catch (err) {
    next(err);
  }
}

// suppr watchlist
export async function removeFromWatchlist(req, res, next) {
  const movieId = parseInt(req.params.movieId);
  try {
    const result = await pool.query(
      `DELETE FROM watchlist WHERE user_id = $1 AND movie_id = $2 RETURNING *`,
      [req.user.sub, movieId]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Not in watchlist" });
    res.json({ message: "Removed from watchlist" });
  } catch (err) {
    next(err);
  }
}

// historique vus

export async function getWatched(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT m.* FROM movies m
       JOIN watched_movies w ON w.movie_id = m.id
       WHERE w.user_id = $1
       ORDER BY w.watched_at DESC`,
      [req.user.sub]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

// marquer vu (pas si encore en watchlist)
export async function addWatched(req, res, next) {
  const movieId = parseInt(req.params.movieId, 10);
  if (Number.isNaN(movieId)) return res.status(400).json({ error: "Identifiant de film invalide." });
  try {
    const { rows } = await pool.query(
      `SELECT
         EXISTS(SELECT 1 FROM watchlist w WHERE w.user_id = $1 AND w.movie_id = $2) AS in_watchlist`,
      [req.user.sub, movieId]
    );
    const r = rows[0];
    if (r.in_watchlist) {
      return res.status(400).json({
        error:
          "Tu ne peux pas marquer ce film comme vu tant qu'il est dans ta watchlist. Retire-le d'abord de cette liste.",
      });
    }
    await pool.query(
      `INSERT INTO watched_movies (user_id, movie_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [req.user.sub, movieId]
    );
    res.status(201).json({ message: "Ajouté aux films vus" });
  } catch (err) {
    next(err);
  }
}

// enlever des vus
export async function removeWatched(req, res, next) {
  const movieId = parseInt(req.params.movieId, 10);
  if (Number.isNaN(movieId)) return res.status(400).json({ error: "Identifiant de film invalide." });
  try {
    const result = await pool.query(
      `DELETE FROM watched_movies WHERE user_id = $1 AND movie_id = $2 RETURNING *`,
      [req.user.sub, movieId]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Pas dans les films vus" });
    res.json({ message: "Retiré des films vus" });
  } catch (err) {
    next(err);
  }
}

// etat favori / wl / vu pour un film
export async function getMovieSaveState(req, res, next) {
  const movieId = parseInt(req.params.movieId, 10);
  if (Number.isNaN(movieId)) return res.status(400).json({ error: "Identifiant de film invalide." });
  try {
    const { rows } = await pool.query(
      `SELECT
         EXISTS(SELECT 1 FROM favorites f WHERE f.user_id = $1 AND f.movie_id = $2) AS in_favorites,
         EXISTS(SELECT 1 FROM watchlist w WHERE w.user_id = $1 AND w.movie_id = $2) AS in_watchlist,
         EXISTS(SELECT 1 FROM watched_movies wm WHERE wm.user_id = $1 AND wm.movie_id = $2) AS in_watched`,
      [req.user.sub, movieId]
    );
    const r = rows[0];
    res.json({
      inFavorites: !!r.in_favorites,
      inWatchlist: !!r.in_watchlist,
      inWatched: !!r.in_watched,
    });
  } catch (err) {
    next(err);
  }
}

// mes avis avec titre film
export async function getMyReviews(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT mr.id, mr.movie_id, mr.rating, mr.comment, mr.created_at, mr.updated_at,
              m.title AS movie_title, m.poster_path AS movie_poster_path
       FROM movie_reviews mr
       JOIN movies m ON m.id = mr.movie_id
       WHERE mr.user_id = $1
       ORDER BY mr.updated_at DESC`,
      [req.user.sub]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}
