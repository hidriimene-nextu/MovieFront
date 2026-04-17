# ExpressMovie (backend)

API Express + PostgreSQL pour un catalogue de films, alimenté au départ via un import TMDB (one-shot).

## Prérequis

- Node.js (LTS recommandé)
- PostgreSQL (via pgAdmin ou autre)

## Installation

```bash
npm install
```

## Configuration

1. Crée un fichier `.env` à partir de `.env.example`.
2. Renseigne les variables Postgres.
3. (Optionnel) Renseigne `TMDB_API_KEY` uniquement si tu veux exécuter l’import.

## Base de données (schéma)

Le schéma de référence est dans `schema.sql`.

- **Via pgAdmin**: crée la base (ex: `MovieDB`), puis exécute le contenu de `schema.sql` dans la base.

## Import TMDB (one-shot)

Ce script sert à peupler la base au tout début.

```bash
npm run import:tmdb
```

Il remplit notamment: `genres`, `movies`, `persons`, `movie_genres`, `movie_actors`.

## Lancer l’API

Dev (nodemon):

```bash
npm run dev
```

Prod:

```bash
npm start
```

Par défaut: `http://localhost:3000`.

## Endpoints

### `GET /`

Healthcheck simple.

### `GET /genres`

Retourne la liste des genres (table `genres`).

### `GET /movies`

Liste paginée des films (table `movies`). Chaque film inclut un champ `genres` (tableau de `{ id, tmdb_id, name }`).

Query params:

- `q`: recherche (titre ou synopsis)
- `genre`: filtre par genre (accepte `genres.id` **ou** `genres.tmdb_id`)
- `minRating`: note minimale (ex: `7.5`)
- `page`: page (>= 1)
- `limit`: taille page (1..50)
- `sort`: `rating` | `releaseDate` | `title` | `voteCount`
- `order`: `asc` | `desc`

Exemples:

```bash
curl "http://localhost:3000/movies?limit=20&page=1&sort=releaseDate&order=desc"
curl "http://localhost:3000/movies?q=batman&minRating=7"
curl "http://localhost:3000/movies?genre=28"
```

Réponse:

```json
{
  "data": [],
  "meta": { "page": 1, "limit": 20, "total": 0, "totalPages": 0 }
}
```

### `GET /movies/:id`

Détail d’un film (accepte `movies.id` **ou** `movies.tmdb_id`) avec:

- `genres`: genres du film
- `cast`: top 20 acteurs
- `director`: infos du réalisateur si présent

Exemple:

```bash
curl "http://localhost:3000/movies/1"
```

### `GET /persons`

Liste paginée des personnes (acteurs et réalisateurs ayant au moins un film).

Query params:

- `q`: recherche par nom
- `page`: page (>= 1)
- `limit`: taille page (1..50)
- `sort`: `name` | `birthday`
- `order`: `asc` | `desc`

Exemple:

```bash
curl "http://localhost:3000/persons?limit=20&page=1&sort=name"
curl "http://localhost:3000/persons?q=smith"
```

### `GET /persons/:id`

Détail d'une personne (accepte `persons.id` **ou** `persons.tmdb_id`) avec:

- `acted_in`: films où la personne a joué (avec `character_name`)
- `directed`: films où la personne est réalisateur

Exemple:

```bash
curl "http://localhost:3000/persons/1"
```

## Notes

- Ne commit pas `.env` (secrets). Utilise `.env.example` comme modèle.

