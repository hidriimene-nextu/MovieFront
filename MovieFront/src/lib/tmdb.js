const TMDB_BASE = "https://image.tmdb.org/t/p/";

// chemin tmdb -> url complete, ou on laisse les urls deja completes
export function resolveTmdbImage(path, size = "w500") {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("/uploads")) return path;
  return `${TMDB_BASE}${size}${path}`;
}
