// page acteur : photo + bio + filmo
import { useTranslation } from "react-i18next";
import MovieCard from "../../../components/MovieCard";

export default function PersonDetailView({
  onBack,
  person,
  movies,
  bio,
  bioTrimmed,
  bioExpanded,
  onToggleBio,
  bioLimit,
  birthDate,
  deathDate,
  personAge,
}) {
  const { t } = useTranslation("common");

  return (
    <div className="page">
      <button type="button" className="back-link" onClick={onBack}>
        {t("person.back")}
      </button>

      <div className="person-header">
        <div>
          {person.profile_path ? (
            <img
              className="person-photo"
              src={`https://image.tmdb.org/t/p/w300${person.profile_path}`}
              alt={person.name}
            />
          ) : (
            <div className="person-photo--placeholder">{t("movie.na")}</div>
          )}
        </div>

        <div>
          <h1 className="person-info__name">{person.name}</h1>

          <div className="person-badges">
            {person.deathday && <span className="person-badge person-badge--accent">{t("person.deceased")}</span>}
            {birthDate && (
              <span className="person-badge">
                {t("person.birth")} {birthDate}
                {personAge !== null && ` — ${t("person.age", { count: personAge })}`}
              </span>
            )}
            {deathDate && <span className="person-badge">{t("person.death", { date: deathDate })}</span>}
            {person.place_of_birth && (
              <span className="person-badge">
                {t("person.place")} {person.place_of_birth}
              </span>
            )}
          </div>

          {bio && (
            <div className="bio-section">
              <h2 className="bio-section__title">{t("person.bioTitle")}</h2>
              <p className="bio-text">{bioTrimmed}</p>
              {bio.length > bioLimit && (
                <button type="button" className="bio-toggle" onClick={onToggleBio}>
                  {bioExpanded ? t("person.readLess") : t("person.readMore")}
                </button>
              )}
            </div>
          )}

          {!bio && (
            <p className="bio-text" style={{ fontStyle: "italic" }}>
              {t("person.noBio")}
            </p>
          )}
        </div>
      </div>

      {movies.length > 0 && (
        <div className="person-filmography">
          <h2 className="person-filmography__header">
            {t("person.filmography")}
            <span
              style={{
                fontSize: "0.85rem",
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                color: "var(--text-muted)",
              }}
            >
              {t("person.filmCount", { count: movies.length })}
            </span>
          </h2>

          <div className="movie-grid">
            {movies.map((movie) => (
              <div key={movie.id} className="movie-card--with-role">
                <MovieCard movie={movie} />
                {movie.role && <div className="film-role-badge">{movie.role}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
