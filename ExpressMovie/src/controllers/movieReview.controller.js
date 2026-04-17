import { pool } from "../db.js";

const MAX_COMMENT = 2000;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

async function movieExists(movieId) {
  const { rows } = await pool.query(`SELECT 1 FROM movies WHERE id = $1`, [movieId]);
  return rows.length > 0;
}

async function fetchReactionCounts(reviewId) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*) FILTER (WHERE kind = 'like')::int AS like_count,
       COUNT(*) FILTER (WHERE kind = 'dislike')::int AS dislike_count
     FROM movie_review_reactions WHERE review_id = $1`,
    [reviewId]
  );
  return {
    like_count: rows[0]?.like_count ?? 0,
    dislike_count: rows[0]?.dislike_count ?? 0,
  };
}

// liste avis + moyenne (my_reaction si connecte)
export async function getMovieReviews(req, res) {
  const movieId = parseInt(req.params.id, 10);
  if (!Number.isFinite(movieId)) return res.status(400).json({ error: "Identifiant de film invalide" });

  if (!(await movieExists(movieId))) return res.status(404).json({ error: "Film introuvable" });

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const offset = (page - 1) * limit;
  const viewerId = req.user?.sub != null ? Number(req.user.sub) : null;

  try {
    const listSql =
      viewerId != null
        ? `SELECT mr.id, mr.rating, mr.comment, mr.created_at, mr.updated_at, u.username, mr.user_id,
            (SELECT COUNT(*)::int FROM movie_review_reactions r WHERE r.review_id = mr.id AND r.kind = 'like') AS like_count,
            (SELECT COUNT(*)::int FROM movie_review_reactions r WHERE r.review_id = mr.id AND r.kind = 'dislike') AS dislike_count,
            (SELECT r.kind FROM movie_review_reactions r WHERE r.review_id = mr.id AND r.user_id = $4 LIMIT 1) AS my_reaction
           FROM movie_reviews mr
           JOIN users u ON u.id = mr.user_id
           WHERE mr.movie_id = $1
           ORDER BY mr.created_at DESC
           LIMIT $2 OFFSET $3`
        : `SELECT mr.id, mr.rating, mr.comment, mr.created_at, mr.updated_at, u.username, mr.user_id,
            (SELECT COUNT(*)::int FROM movie_review_reactions r WHERE r.review_id = mr.id AND r.kind = 'like') AS like_count,
            (SELECT COUNT(*)::int FROM movie_review_reactions r WHERE r.review_id = mr.id AND r.kind = 'dislike') AS dislike_count,
            NULL::text AS my_reaction
           FROM movie_reviews mr
           JOIN users u ON u.id = mr.user_id
           WHERE mr.movie_id = $1
           ORDER BY mr.created_at DESC
           LIMIT $2 OFFSET $3`;

    const listParams = viewerId != null ? [movieId, limit, offset, viewerId] : [movieId, limit, offset];

    const [listRes, aggRes] = await Promise.all([
      pool.query(listSql, listParams),
      pool.query(
        `SELECT COUNT(*)::int AS cnt, COALESCE(AVG(rating), 0)::numeric(4,2) AS avg_rating
         FROM movie_reviews WHERE movie_id = $1`,
        [movieId]
      ),
    ]);

    const total = aggRes.rows[0]?.cnt ?? 0;
    const average_rating = aggRes.rows[0]?.avg_rating != null ? Number(aggRes.rows[0].avg_rating) : null;

    res.json({
      reviews: listRes.rows,
      total,
      page,
      limit,
      average_rating,
      count: total,
    });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

function parseRating(body) {
  const r = body.rating;
  if (r === undefined || r === null || r === "") return { error: "La note est requise" };
  const n = typeof r === "string" ? parseFloat(r) : Number(r);
  if (!Number.isFinite(n) || n < 0 || n > 10) return { error: "La note doit être entre 0 et 10" };
  return { value: Math.round(n * 10) / 10 };
}

function parseComment(body) {
  const c = body.comment;
  if (c === undefined || c === null) return { value: null };
  if (typeof c !== "string") return { error: "Commentaire invalide" };
  const t = c.trim();
  if (t.length > MAX_COMMENT) return { error: `Commentaire trop long (${MAX_COMMENT} caractères max)` };
  return { value: t.length ? t : null };
}

// creer ou maj mon avis
export async function upsertMovieReview(req, res) {
  const movieId = parseInt(req.params.id, 10);
  const userId = req.user.sub;
  if (!Number.isFinite(movieId)) return res.status(400).json({ error: "Identifiant de film invalide" });

  if (!(await movieExists(movieId))) return res.status(404).json({ error: "Film introuvable" });

  const rCheck = parseRating(req.body);
  if (rCheck.error) return res.status(400).json({ error: rCheck.error });
  const cCheck = parseComment(req.body);
  if (cCheck.error) return res.status(400).json({ error: cCheck.error });

  try {
    const { rows } = await pool.query(
      `INSERT INTO movie_reviews (user_id, movie_id, rating, comment, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id, movie_id)
       DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, updated_at = NOW()
       RETURNING id, user_id, movie_id, rating, comment, created_at, updated_at`,
      [userId, movieId, rCheck.value, cCheck.value]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// suppr mon avis
export async function deleteMyMovieReview(req, res) {
  const movieId = parseInt(req.params.id, 10);
  const userId = req.user.sub;
  if (!Number.isFinite(movieId)) return res.status(400).json({ error: "Identifiant de film invalide" });

  try {
    const { rows } = await pool.query(
      `DELETE FROM movie_reviews WHERE movie_id = $1 AND user_id = $2 RETURNING id`,
      [movieId, userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Aucun avis à supprimer" });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

// like / dislike / retirer sur un avis pas le mien
export async function setReviewReaction(req, res) {
  const movieId = parseInt(req.params.id, 10);
  const reviewId = parseInt(req.params.reviewId, 10);
  const userId = req.user.sub;
  if (!Number.isFinite(movieId) || !Number.isFinite(reviewId)) {
    return res.status(400).json({ error: "Identifiants invalides" });
  }

  const { kind } = req.body;
  const remove = kind === null || kind === undefined || kind === "";

  if (!remove && kind !== "like" && kind !== "dislike") {
    return res.status(400).json({ error: "kind doit être like, dislike ou null" });
  }

  try {
    const { rows: revRows } = await pool.query(
      `SELECT user_id FROM movie_reviews WHERE id = $1 AND movie_id = $2`,
      [reviewId, movieId]
    );
    if (revRows.length === 0) return res.status(404).json({ error: "Avis introuvable" });

    if (Number(revRows[0].user_id) === Number(userId)) {
      return res.status(400).json({ error: "Tu ne peux pas réagir à ton propre avis" });
    }

    if (remove) {
      await pool.query(
        `DELETE FROM movie_review_reactions WHERE review_id = $1 AND user_id = $2`,
        [reviewId, userId]
      );
    } else {
      await pool.query(
        `INSERT INTO movie_review_reactions (review_id, user_id, kind)
         VALUES ($1, $2, $3)
         ON CONFLICT (review_id, user_id) DO UPDATE SET kind = EXCLUDED.kind, created_at = NOW()`,
        [reviewId, userId, kind]
      );
    }

    const myRow = await pool.query(
      `SELECT kind FROM movie_review_reactions WHERE review_id = $1 AND user_id = $2`,
      [reviewId, userId]
    );
    const counts = await fetchReactionCounts(reviewId);

    res.json({
      review_id: reviewId,
      ...counts,
      my_reaction: myRow.rows[0]?.kind ?? null,
    });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}
