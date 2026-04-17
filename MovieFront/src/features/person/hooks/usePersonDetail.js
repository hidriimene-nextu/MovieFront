// acteur + filmographie + bio tronquee
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../api/axios";
import i18n from "../../../i18n";

const BIO_LIMIT = 400;

export function usePersonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState(null);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bioExpanded, setBioExpanded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setBioExpanded(false);

    Promise.all([api.get(`/persons/${id}`), api.get(`/persons/${id}/movies`)])
      .then(([personRes, moviesRes]) => {
        setPerson(personRes.data);
        setMovies(Array.isArray(moviesRes.data) ? moviesRes.data : []);
      })
      .catch(() => setError(i18n.t("person.notFound")))
      .finally(() => setLoading(false));
  }, [id]);

  const bio = person?.biography || "";
  const bioTrimmed =
    bio.length > BIO_LIMIT && !bioExpanded ? `${bio.slice(0, BIO_LIMIT).trimEnd()}…` : bio;

  return {
    navigate,
    person,
    movies,
    loading,
    error,
    bio,
    bioTrimmed,
    bioExpanded,
    setBioExpanded,
    bioLimit: BIO_LIMIT,
  };
}

