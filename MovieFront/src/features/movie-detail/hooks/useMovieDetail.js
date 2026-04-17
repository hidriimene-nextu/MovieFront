// charge film + casting pour la page detail
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../../api/axios";
import i18n from "../../../i18n";

export function useMovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    Promise.all([api.get(`/movies/${id}`), api.get(`/movies/${id}/cast`)])
      .then(([movieRes, castRes]) => {
        setMovie(movieRes.data);
        setCast(Array.isArray(castRes.data) ? castRes.data : []);
      })
      .catch(() => setError(i18n.t("movie.notFound")))
      .finally(() => setLoading(false));
  }, [id]);

  return { id, movie, cast, loading, error };
}
