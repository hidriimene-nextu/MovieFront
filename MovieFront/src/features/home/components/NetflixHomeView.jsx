// hero + rangées par genre
import { useTranslation } from "react-i18next";
import HeroSection from "../../../components/HeroSection";
import MovieRow from "../../../components/MovieRow";

export default function NetflixHomeView({ loading, error, data }) {
  const { t } = useTranslation("common");

  if (loading) {
    return (
      <div className="loading" role="status" aria-live="polite" aria-busy="true">
        {t("a11y.loadingCatalog")}
      </div>
    );
  }
  if (error) {
    return (
      <div className="loading" role="alert">
        {error}
      </div>
    );
  }
  if (!data) return null;

  return (
    <>
      <HeroSection movie={data.featured} />
      <div className="movie-rows">
        {data.rows.map((g) => (
          <MovieRow key={g.id} genre={g} />
        ))}
      </div>
    </>
  );
}
