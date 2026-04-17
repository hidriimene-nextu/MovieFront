import { pool } from "../db.js";

function isValidDate(str) {
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(Date.parse(str));
}

function parseActors(raw) {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr)
      ? arr.filter((a) => a.person_id && Number.isFinite(Number(a.person_id)))
      : [];
  } catch {
    return [];
  }
}

function parseGenreIds(raw) {
  if (!raw) return [];
  return (Array.isArray(raw) ? raw : [raw])
    .map(Number)
    .filter((n) => Number.isFinite(n) && n > 0);
}

function validateMovieFields(body) {
  const { title, release_date, runtime } = body;
  const errors = {};

  if (!title?.trim()) {
    errors.title = "Le titre est requis";
  } else if (title.trim().length > 500) {
    errors.title = "Titre trop long (500 caractères max)";
  }

  if (!release_date) {
    errors.release_date = "La date de sortie est requise";
  } else if (!isValidDate(release_date)) {
    errors.release_date = "Format invalide (attendu : AAAA-MM-JJ)";
  }

  if (runtime !== undefined && runtime !== "") {
    const rt = parseInt(runtime, 10);
    if (!Number.isInteger(rt) || rt <= 0) {
      errors.runtime = "La durée doit être un entier positif";
    }
  }

  return errors;
}

async function syncGenres(client, movieId, genreIds) {
  await client.query(`DELETE FROM movie_genres WHERE movie_id = $1`, [movieId]);
  if (genreIds.length > 0) {
    const vals = genreIds.map((gid, i) => `($1, $${i + 2})`).join(", ");
    await client.query(
      `INSERT INTO movie_genres (movie_id, genre_id) VALUES ${vals} ON CONFLICT DO NOTHING`,
      [movieId, ...genreIds]
    );
  }
}

async function syncActors(client, movieId, actors) {
  await client.query(`DELETE FROM movie_actors WHERE movie_id = $1`, [movieId]);
  for (let i = 0; i < actors.length; i++) {
    const { person_id, character_name } = actors[i];
    await client.query(
      `INSERT INTO movie_actors (movie_id, person_id, character_name, cast_order)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [movieId, Number(person_id), character_name?.trim() || null, i + 1]
    );
  }
}

// admin : creer film + genres + acteurs
export async function createMovieAdmin(req, res) {
  const { title, overview, release_date, runtime, poster_url, backdrop_url } = req.body;

  const genreIds = parseGenreIds(req.body.genres);
  const actors   = parseActors(req.body.actors);

  const errors = validateMovieFields({ title, release_date, runtime });
  if (genreIds.length === 0) errors.genres = "Sélectionnez au moins un genre";

  if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

  const poster_path = req.files?.poster?.[0]
    ? `/uploads/posters/${req.files.poster[0].filename}`
    : poster_url?.trim() || null;

  const backdrop_path = req.files?.backdrop?.[0]
    ? `/uploads/posters/${req.files.backdrop[0].filename}`
    : backdrop_url?.trim() || null;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      `INSERT INTO movies (title, overview, release_date, runtime, poster_path, backdrop_path)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        overview?.trim() || null,
        release_date,
        runtime ? parseInt(runtime, 10) : null,
        poster_path,
        backdrop_path,
      ]
    );
    const movie = rows[0];

    await syncGenres(client, movie.id, genreIds);
    await syncActors(client, movie.id, actors);

    await client.query("COMMIT");
    res.status(201).json(movie);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.sendStatus(500);
  } finally {
    client.release();
  }
}

// admin : maj film
export async function updateMovieAdmin(req, res) {
  const movieId = parseInt(req.params.id, 10);
  const { title, overview, release_date, runtime, poster_url, backdrop_url } = req.body;

  const genreIds = parseGenreIds(req.body.genres);
  const actors   = parseActors(req.body.actors);

  const errors = validateMovieFields({ title, release_date, runtime });
  if (genreIds.length === 0) errors.genres = "Sélectionnez au moins un genre";

  if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

  // image : upload > url > sinon on touche pas
  const newPosterPath = req.files?.poster?.[0]
    ? `/uploads/posters/${req.files.poster[0].filename}`
    : poster_url?.trim() || undefined;

  const newBackdropPath = req.files?.backdrop?.[0]
    ? `/uploads/posters/${req.files.backdrop[0].filename}`
    : backdrop_url?.trim() || undefined;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // set dynamique pour pas ecraser poster/backdrop si pas fourni
    const sets = [
      "title = $1",
      "overview = $2",
      "release_date = $3",
      "runtime = $4",
    ];
    const params = [
      title.trim(),
      overview?.trim() || null,
      release_date,
      runtime ? parseInt(runtime, 10) : null,
    ];

    if (newPosterPath !== undefined) {
      params.push(newPosterPath);
      sets.push(`poster_path = $${params.length}`);
    }
    if (newBackdropPath !== undefined) {
      params.push(newBackdropPath);
      sets.push(`backdrop_path = $${params.length}`);
    }

    params.push(movieId);
    const { rows } = await client.query(
      `UPDATE movies SET ${sets.join(", ")} WHERE id = $${params.length} RETURNING *`,
      params
    );

    if (rows.length === 0) {
      await client.query("ROLLBACK");
      return res.sendStatus(404);
    }

    await syncGenres(client, movieId, genreIds);
    await syncActors(client, movieId, actors);

    await client.query("COMMIT");
    res.json(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.sendStatus(500);
  } finally {
    client.release();
  }
}

// admin : suppr film
export async function deleteMovieAdmin(req, res) {
  const movieId = parseInt(req.params.id, 10);
  try {
    const { rows } = await pool.query(
      `DELETE FROM movies WHERE id = $1 RETURNING id`,
      [movieId]
    );
    if (rows.length === 0) return res.sendStatus(404);
    res.json({ deleted: movieId });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// genres lies a un film
export async function getMovieGenres(req, res) {
  const movieId = parseInt(req.params.id, 10);
  try {
    const { rows } = await pool.query(
      `SELECT g.id, g.name FROM genres g
       JOIN movie_genres mg ON mg.genre_id = g.id
       WHERE mg.movie_id = $1`,
      [movieId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// ── POST /admin/genres ────────────────────────────────────────────
export async function createGenreAdmin(req, res) {
  const { name } = req.body;

  if (!name?.trim()) return res.status(400).json({ error: "Le nom du genre est requis" });
  if (name.trim().length > 100) return res.status(400).json({ error: "Nom trop long (100 caractères max)" });

  try {
    const { rows } = await pool.query(
      `INSERT INTO genres (name) VALUES ($1) RETURNING *`,
      [name.trim()]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "23505") return res.status(409).json({ error: "Ce genre existe déjà" });
    console.error(err);
    res.sendStatus(500);
  }
}

// maj genre
export async function updateGenreAdmin(req, res) {
  const genreId = parseInt(req.params.id, 10);
  const { name } = req.body;

  if (!name?.trim()) return res.status(400).json({ error: "Le nom du genre est requis" });
  if (name.trim().length > 100) return res.status(400).json({ error: "Nom trop long (100 caractères max)" });

  try {
    const { rows } = await pool.query(
      `UPDATE genres SET name = $1 WHERE id = $2 RETURNING *`,
      [name.trim(), genreId]
    );
    if (rows.length === 0) return res.sendStatus(404);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === "23505") return res.status(409).json({ error: "Ce genre existe déjà" });
    console.error(err);
    res.sendStatus(500);
  }
}

// suppr genre
export async function deleteGenreAdmin(req, res) {
  const genreId = parseInt(req.params.id, 10);
  try {
    const { rows } = await pool.query(
      `DELETE FROM genres WHERE id = $1 RETURNING id`,
      [genreId]
    );
    if (rows.length === 0) return res.sendStatus(404);
    res.json({ deleted: genreId });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// compteurs globaux
export async function getAdminStats(req, res) {
  try {
    const { rows } = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM movies) AS movies,
        (SELECT COUNT(*)::int FROM genres) AS genres,
        (SELECT COUNT(*)::int FROM movie_reviews) AS reviews,
        (SELECT COUNT(*)::int FROM persons) AS persons,
        (SELECT COUNT(*)::int FROM favorites) AS favorites,
        (SELECT COUNT(*)::int FROM watchlist) AS watchlist
    `);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}
