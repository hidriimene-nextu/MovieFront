// carte acteur dans le casting
import { Link } from "react-router-dom";
import { resolveTmdbImage } from "../../../lib/tmdb";

export default function CastCard({ actor }) {
  const src = actor.profile_path ? resolveTmdbImage(actor.profile_path, "w185") : null;

  return (
    <Link to={`/persons/${actor.id}`} className="cast-card">
      <div className="cast-card__img-wrap">
        {src ? (
          <img className="cast-card__img" src={src} alt={actor.name} loading="lazy" />
        ) : (
          <div className="cast-card__img-placeholder">N/A</div>
        )}
      </div>
      <div className="cast-card__footer">
        <p className="cast-card__name">{actor.name}</p>
        {actor.character_name && <p className="cast-card__role">{actor.character_name}</p>}
      </div>
    </Link>
  );
}
