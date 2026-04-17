import { pool } from "../db.js";

// films ou la personne est acteur ou real
export async function getPersonMovies(req, res) {
  const id = parseInt(req.params.id);

  try {
    const result = await pool.query(
      `
      SELECT DISTINCT
        m.id,
        m.title,
        m.poster_path,
        m.release_date,
        m.vote_average,
        CASE
          WHEN m.director_id = $1 THEN 'Réalisateur'
          ELSE ma.character_name
        END AS role
      FROM movies m
      LEFT JOIN movie_actors ma ON ma.movie_id = m.id AND ma.person_id = $1
      WHERE ma.person_id = $1 OR m.director_id = $1
      ORDER BY m.release_date DESC NULLS LAST
      `,
      [id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

export async function getAllPersons(req, res) {
  const { search } = req.query;
  try {
    let result;
    if (search?.trim()) {
      result = await pool.query(
        `SELECT id, name, profile_path FROM persons
         WHERE lower(name) ILIKE $1
         ORDER BY name ASC
         LIMIT 30`,
        [`%${search.trim().toLowerCase()}%`]
      );
    } else {
      result = await pool.query(
        `SELECT id, name, profile_path FROM persons ORDER BY name ASC LIMIT 100`
      );
    }
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
}

export async function getPersonById(req, res) {
  const id = parseInt(req.params.id);

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM persons
      WHERE id=$1
      `,
      [id]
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