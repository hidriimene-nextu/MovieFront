import fetch from "node-fetch";
import { pool } from "./db.js";
import dotenv from "dotenv";
dotenv.config();

const API_KEY = process.env.TMDB_API_KEY;

// petits helpers en haut

async function fetchJSON(url) {
  const res = await fetch(url);
  return res.json();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Première bande-annonce YouTube officielle, sinon première trailer YouTube. */
function pickTrailerYoutubeKey(videos) {
  const list = videos?.results;
  if (!Array.isArray(list) || !list.length) return null;
  const isTrailerYt = (v) => v.site === "YouTube" && v.type === "Trailer";
  const official = list.find((v) => isTrailerYt(v) && v.official);
  if (official?.key) return official.key;
  const any = list.find(isTrailerYt);
  return any?.key ?? null;
}

async function upsertPerson(person) {
  if (!person.name) return null;

  const result = await pool.query(
    `INSERT INTO persons (tmdb_id, name, biography, profile_path, birthday, deathday, place_of_birth)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (tmdb_id) DO UPDATE SET
        name = EXCLUDED.name,
        biography = EXCLUDED.biography,
        profile_path = EXCLUDED.profile_path,
        birthday = EXCLUDED.birthday,
        deathday = EXCLUDED.deathday,
        place_of_birth = EXCLUDED.place_of_birth
     RETURNING id`,
    [
      person.id,
      person.name,
      person.biography || null,
      person.profile_path || null,
      person.birthday || null,
      person.deathday || null,
      person.place_of_birth || null,
    ]
  );

  return result.rows[0].id;
}

// etape 1 : genres

async function importGenres() {
  console.log("➡️ Importation des genres...");

  const data = await fetchJSON(
    `https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=fr-FR`
  );

  for (const genre of data.genres) {
    await pool.query(
      `INSERT INTO genres (tmdb_id, name)
       VALUES ($1, $2)
       ON CONFLICT (tmdb_id) DO NOTHING`,
      [genre.id, genre.name]
    );
  }

  console.log("✔ Genres importés !");
}

// etape 2 : films + details

const POPULAR_PAGES = 5;
const TOP_RATED_PAGES = 5;
const DELAY_MS = 100;

async function importMovies() {
  console.log("Récupération des listes de films (popular + top_rated)...");

  const seenIds = new Set();
  const moviesToImport = [];

  for (let page = 1; page <= POPULAR_PAGES; page++) {
    const data = await fetchJSON(
      `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=fr-FR&region=FR&page=${page}`
    );
    for (const m of data.results || []) {
      if (!seenIds.has(m.id)) {
        seenIds.add(m.id);
        moviesToImport.push(m);
      }
    }
    await sleep(DELAY_MS);
  }

  for (let page = 1; page <= TOP_RATED_PAGES; page++) {
    const data = await fetchJSON(
      `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}&language=fr-FR&region=FR&page=${page}`
    );
    for (const m of data.results || []) {
      if (!seenIds.has(m.id)) {
        seenIds.add(m.id);
        moviesToImport.push(m);
      }
    }
    await sleep(DELAY_MS);
  }

  console.log(`➡️ Importation de ${moviesToImport.length} films...`);

  for (const movie of moviesToImport) {
    console.log(`➡️ Film : ${movie.title}`);

    await sleep(DELAY_MS);

    // detail film (credits + videos)
    const details = await fetchJSON(
      `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${API_KEY}&language=fr-FR&append_to_response=credits,videos`
    );

    const trailerKey = pickTrailerYoutubeKey(details.videos);

    // realisateur si ya
    const crew = details.credits?.crew || [];
    const director = crew.find((c) => c.job === "Director");

    let directorId = null;

    if (director) {
      await sleep(DELAY_MS);
      const directorDetails = await fetchJSON(
        `https://api.themoviedb.org/3/person/${director.id}?api_key=${API_KEY}&language=fr-FR`
      );
      directorId = await upsertPerson(directorDetails);
    }

    // upsert movie en base
    const movieResult = await pool.query(
      `INSERT INTO movies
        (tmdb_id, title, overview, poster_path, backdrop_path, release_date,
         runtime, budget, revenue, vote_average, vote_count, director_id,
         trailer_youtube_key)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       ON CONFLICT (tmdb_id) DO UPDATE SET
         title = EXCLUDED.title,
         overview = EXCLUDED.overview,
         poster_path = EXCLUDED.poster_path,
         backdrop_path = EXCLUDED.backdrop_path,
         release_date = EXCLUDED.release_date,
         runtime = EXCLUDED.runtime,
         budget = EXCLUDED.budget,
         revenue = EXCLUDED.revenue,
         vote_average = EXCLUDED.vote_average,
         vote_count = EXCLUDED.vote_count,
         director_id = EXCLUDED.director_id,
         trailer_youtube_key = EXCLUDED.trailer_youtube_key
       RETURNING id`,
      [
        details.id,
        details.title,
        details.overview || null,
        details.poster_path || null,
        details.backdrop_path || null,
        details.release_date || null,

        details.runtime || null,
        details.budget || null,
        details.revenue || null,
        details.vote_average || null,
        details.vote_count || null,

        directorId,
        trailerKey,
      ]
    );

    const movieId = movieResult.rows[0].id;

    // liens genres
    for (const genre of details.genres) {
      const genreRes = await pool.query(`SELECT id FROM genres WHERE tmdb_id = $1`, [genre.id]);
      const genreId = genreRes.rows[0]?.id;

      if (genreId) {
        await pool.query(
          `INSERT INTO movie_genres (movie_id, genre_id)
           VALUES ($1, $2)
           ON CONFLICT DO NOTHING`,
          [movieId, genreId]
        );
      }
    }

    // cast max 20 sinon cest trop long
    const cast = (details.credits?.cast || []).slice(0, 20);

    for (const actor of cast) {
      await sleep(DELAY_MS);
      const actorDetails = await fetchJSON(
        `https://api.themoviedb.org/3/person/${actor.id}?api_key=${API_KEY}&language=fr-FR`
      );

      const actorId = await upsertPerson(actorDetails);

      await pool.query(
        `INSERT INTO movie_actors (movie_id, person_id, character_name, cast_order)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING`,
        [movieId, actorId, actor.character || null, actor.order]
      );
    }
  }

  console.log("✔ Films + casting + réalisateurs importés !");
}

// lancement

async function main() {
  console.log("🚀 Import TMDB démarré...");
  await importGenres();
  await importMovies();
  console.log("🎉 Import TMDB terminé !");
  process.exit();
}

main();
