// graphiques et chiffres stats visionnage
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { resolveTmdbImage } from "../../../lib/tmdb";

function formatRuntimeMinutes(mins, t) {
  const total = Number(mins) || 0;
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return t("stats.durationMinutes", { m });
  if (m === 0) return t("stats.durationHours", { h });
  return t("stats.durationHoursMinutes", { h, m });
}

export default function StatsPageView({ loading, error, data, period, onPeriodChange }) {
  const { t } = useTranslation("common");

  if (loading) {
    return (
      <div className="page">
        <div className="loading">{t("stats.loading")}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="listpage-header">
          <h1 className="listpage-header__title">{t("stats.title")}</h1>
        </div>
        <p className="stats-error" role="alert">
          {t("stats.loadError")}
        </p>
      </div>
    );
  }

  const totalWatched = data?.totalWatched ?? 0;
  const maxActivity = Math.max(1, ...(data?.byMonth || []).map((b) => b.count));

  return (
    <div className="page stats-page">
      <div className="listpage-header">
        <div>
          <p className="listpage-header__eyebrow">{t("stats.eyebrow")}</p>
          <h1 className="listpage-header__title">{t("stats.title")}</h1>
        </div>
        <div className="listpage-header__meta stats-page__header-actions">
          <div className="stats-period" role="group" aria-label={t("stats.periodLabel")}>
            {["all", "year", "30d"].map((p) => (
              <button
                key={p}
                type="button"
                className={`stats-period__btn ${period === p ? "stats-period__btn--active" : ""}`}
                onClick={() => onPeriodChange(p)}
              >
                {t(`stats.period.${p}`)}
              </button>
            ))}
          </div>
          <Link to="/profile" className="btn btn-ghost">
            {t("library.profileLink")}
          </Link>
        </div>
      </div>

      {totalWatched === 0 ? (
        <div className="col-empty stats-page__empty" style={{ padding: "2.5rem 1rem" }}>
          <p className="col-empty__title">{t("stats.emptyTitle")}</p>
          <p className="col-empty__sub">{t("stats.emptySub")}</p>
          <Link to="/" className="btn-primary" style={{ marginTop: "1rem" }}>
            {t("library.explorer")}
          </Link>
        </div>
      ) : (
        <>
          <div className="stats-kpi">
            <div className="stats-kpi__card">
              <p className="stats-kpi__label">{t("stats.moviesCount")}</p>
              <p className="stats-kpi__value">{totalWatched}</p>
            </div>
            <div className="stats-kpi__card">
              <p className="stats-kpi__label">{t("stats.totalTime")}</p>
              <p className="stats-kpi__value">{formatRuntimeMinutes(data.totalRuntimeMinutes, t)}</p>
              {(data.unknownRuntimeCount ?? 0) > 0 && (
                <p className="stats-kpi__hint">
                  {t("stats.unknownRuntime", { count: data.unknownRuntimeCount })}
                </p>
              )}
            </div>
          </div>

          <section className="stats-section" aria-labelledby="stats-genres-heading">
            <h2 id="stats-genres-heading" className="stats-section__title">
              {t("stats.topGenres")}
            </h2>
            {(data.topGenres || []).length === 0 ? (
              <p className="stats-section__empty">{t("stats.noGenres")}</p>
            ) : (
              <ul className="stats-genre-list">
                {data.topGenres.map((g) => (
                  <li key={g.id} className="stats-genre-row">
                    <div className="stats-genre-row__head">
                      <span className="stats-genre-row__name">{g.name}</span>
                      <span className="stats-genre-row__pct">
                        {g.percent} % — {t("stats.genreCount", { count: g.count })}
                      </span>
                    </div>
                    <div className="stats-bar-track" aria-hidden="true">
                      <div className="stats-bar-fill" style={{ width: `${Math.min(100, g.percent)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="stats-section" aria-labelledby="stats-activity-heading">
            <h2 id="stats-activity-heading" className="stats-section__title">
              {t("stats.activity")}
            </h2>
            {(data.byMonth || []).length === 0 ? (
              <p className="stats-section__empty">{t("stats.noActivity")}</p>
            ) : (
              <div className="stats-activity-chart" role="img" aria-label={t("stats.activityChartAria")}>
                <div className="stats-activity-bars">
                  {data.byMonth.map((row) => (
                    <div key={row.bucket} className="stats-activity-col">
                      <div
                        className="stats-activity-bar"
                        style={{ height: `${(row.count / maxActivity) * 100}%` }}
                        title={`${row.bucket}: ${row.count}`}
                      />
                      <span className="stats-activity-label">{row.bucket.slice(5)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="stats-section stats-section--extremes" aria-labelledby="stats-extremes-heading">
            <h2 id="stats-extremes-heading" className="stats-section__title">
              {t("stats.extremes")}
            </h2>
            <div className="stats-extremes-grid">
              <ExtremeCard movie={data.longest} label={t("stats.longest")} t={t} />
              <ExtremeCard movie={data.shortest} label={t("stats.shortest")} t={t} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function ExtremeCard({ movie, label, t }) {
  if (!movie?.id) {
    return (
      <div className="stats-extreme-card stats-extreme-card--empty">
        <p className="stats-extreme-card__label">{label}</p>
        <p className="stats-extreme-card__none">{t("stats.noRuntime")}</p>
      </div>
    );
  }
  const poster = movie.poster_path ? resolveTmdbImage(movie.poster_path, "w185") : null;
  return (
    <Link to={`/movies/${movie.id}`} className="stats-extreme-card">
      {poster ? (
        <img className="stats-extreme-card__poster" src={poster} alt="" width={92} height={138} loading="lazy" />
      ) : (
        <div className="stats-extreme-card__poster stats-extreme-card__poster--empty" aria-hidden>
          —
        </div>
      )}
      <div className="stats-extreme-card__body">
        <p className="stats-extreme-card__label">{label}</p>
        <p className="stats-extreme-card__title">{movie.title}</p>
        {movie.runtime != null && (
          <p className="stats-extreme-card__meta">
            {t("stats.runtimeMin", { n: movie.runtime })}
          </p>
        )}
      </div>
    </Link>
  );
}
