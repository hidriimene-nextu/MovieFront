// liste genres pour le filtre
import { useEffect, useState } from "react";
import api from "../../../api/axios";

export function useGenres() {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    api
      .get("/genres")
      .then((res) => setGenres(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  return genres;
}
