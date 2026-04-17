// stats visionnage selon periode (all / an / 30j)
import { useState, useEffect, useCallback } from "react";
import api from "../../../api/axios";

export function useStatsPage() {
  const [period, setPeriod] = useState("all");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: body } = await api.get("/users/stats", { params: { period } });
      setData(body);
    } catch (e) {
      const msg =
        e?.response?.data?.error ||
        e?.message ||
        "Error";
      setError(typeof msg === "string" ? msg : "Error");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  return { period, setPeriod, data, loading, error, reload: load };
}
