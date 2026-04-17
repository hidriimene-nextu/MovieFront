-- Schema source-of-truth for ExpressMovie (PostgreSQL)
-- Apply in pgAdmin or via psql. Safe to run on a new database.

BEGIN;

-- ----------------------------
-- Core reference tables
-- ----------------------------


-- Add to your schema

CREATE TABLE IF NOT EXISTS users (
  id        BIGSERIAL PRIMARY KEY,
  email     TEXT NOT NULL UNIQUE,
  password  TEXT NOT NULL,               
  username  TEXT NOT NULL,
  role      TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  accent_hex TEXT NOT NULL DEFAULT '#c95e2a',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Refresh tokens persistants (cookie HTTP-only côté client)
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         BIGSERIAL PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT   NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS refresh_tokens_user_idx ON refresh_tokens (user_id);
CREATE INDEX IF NOT EXISTS refresh_tokens_expires_idx ON refresh_tokens (expires_at);


CREATE TABLE IF NOT EXISTS genres (
  id BIGSERIAL PRIMARY KEY,
  tmdb_id BIGINT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS persons (
  id BIGSERIAL PRIMARY KEY,
  tmdb_id BIGINT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  biography TEXT,
  profile_path TEXT,
  birthday DATE,
  deathday DATE,
  place_of_birth TEXT
);

CREATE TABLE IF NOT EXISTS movies (
  id BIGSERIAL PRIMARY KEY,
  tmdb_id BIGINT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  overview TEXT,
  poster_path TEXT,
  backdrop_path TEXT,
  release_date DATE,
  runtime INTEGER,
  budget BIGINT,
  revenue BIGINT,
  vote_average NUMERIC(4,2) CHECK (vote_average IS NULL OR (vote_average >= 0 AND vote_average <= 10)),
  vote_count INTEGER CHECK (vote_count IS NULL OR vote_count >= 0),
  director_id BIGINT REFERENCES persons(id) ON DELETE SET NULL,
  trailer_youtube_key TEXT
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id  BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, movie_id)
);

-- Watchlist
CREATE TABLE IF NOT EXISTS watchlist (
  user_id  BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, movie_id)
);

-- Films déjà vus (hors favoris / watchlist pour l’ajout)
CREATE TABLE IF NOT EXISTS watched_movies (
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id   BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, movie_id)
);

CREATE INDEX IF NOT EXISTS watched_movies_user_idx ON watched_movies (user_id);

-- ----------------------------
-- Join tables
-- ----------------------------

CREATE TABLE IF NOT EXISTS movie_genres (
  movie_id BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  genre_id BIGINT NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE IF NOT EXISTS movie_actors (
  movie_id BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  person_id BIGINT NOT NULL REFERENCES persons(id) ON DELETE CASCADE,
  character_name TEXT,
  cast_order INTEGER,
  PRIMARY KEY (movie_id, person_id)
);

-- ----------------------------
-- Helpful indexes for catalogue queries
-- ----------------------------

CREATE INDEX IF NOT EXISTS movies_vote_average_idx ON movies (vote_average DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS movies_release_date_idx ON movies (release_date DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS movies_vote_count_idx ON movies (vote_count DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS movies_title_lower_idx ON movies (lower(title));
CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);

CREATE INDEX IF NOT EXISTS movie_genres_genre_id_idx ON movie_genres (genre_id);
CREATE INDEX IF NOT EXISTS movie_genres_movie_id_idx ON movie_genres (movie_id);
CREATE INDEX IF NOT EXISTS movie_actors_movie_id_idx ON movie_actors (movie_id);
CREATE INDEX IF NOT EXISTS favorites_user_id_idx ON favorites (user_id);
CREATE INDEX IF NOT EXISTS watchlist_user_id_idx ON watchlist (user_id);
CREATE INDEX IF NOT EXISTS movie_actors_cast_order_idx ON movie_actors (cast_order ASC NULLS LAST);

CREATE INDEX IF NOT EXISTS persons_name_lower_idx ON persons (lower(name));

-- ----------------------------
-- Collections (user-defined groupings)
-- ----------------------------

CREATE TABLE IF NOT EXISTS collections (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  cover_url   TEXT,
  type        TEXT NOT NULL DEFAULT 'favorites' CHECK (type IN ('favorites', 'watchlist')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collection_movies (
  collection_id BIGINT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  movie_id      BIGINT NOT NULL REFERENCES movies(id)  ON DELETE CASCADE,
  added_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (collection_id, movie_id)
);

CREATE INDEX IF NOT EXISTS collections_user_id_idx      ON collections (user_id);
CREATE INDEX IF NOT EXISTS collection_movies_coll_idx   ON collection_movies (collection_id);

-- ----------------------------
-- Avis utilisateurs (note + commentaire optionnel)
-- ----------------------------

CREATE TABLE IF NOT EXISTS movie_reviews (
  id         BIGSERIAL PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id   BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  rating     NUMERIC(3,1) NOT NULL CHECK (rating >= 0 AND rating <= 10),
  comment    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, movie_id)
);

CREATE INDEX IF NOT EXISTS movie_reviews_movie_created_idx ON movie_reviews (movie_id, created_at DESC);

-- Réactions (j'aime / je n'aime pas) sur les avis des autres
CREATE TABLE IF NOT EXISTS movie_review_reactions (
  review_id BIGINT NOT NULL REFERENCES movie_reviews(id) ON DELETE CASCADE,
  user_id   BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind      TEXT NOT NULL CHECK (kind IN ('like', 'dislike')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (review_id, user_id)
);

CREATE INDEX IF NOT EXISTS movie_review_reactions_review_idx ON movie_review_reactions (review_id);

COMMIT;

