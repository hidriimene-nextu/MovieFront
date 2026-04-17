// donnees accueil type netflix (featured + lignes par genre)
import { useEffect, useState } from "react";
import api from "../../../api/axios";
import i18n from "../../../i18n";

export function useNetflixHomeData(enabled) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setError(null);
    api
      .get("/movies/home")
      .then((res) => setData(res.data))
      .catch(() => setError(i18n.t("home.loadCatalogError")))
      .finally(() => setLoading(false));
  }, [enabled]);

  return { data, loading, error };
}
