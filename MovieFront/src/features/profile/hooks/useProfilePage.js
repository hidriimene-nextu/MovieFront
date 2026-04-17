// profil + compteurs listes + derniers avis
import { useEffect, useState } from "react";
import api from "../../../api/axios";

export function useProfilePage() {
  const [profile, setProfile] = useState(null);
  const [favCount, setFavCount] = useState(0);
  const [watchCount, setWatchCount] = useState(0);
  const [watchedCount, setWatchedCount] = useState(0);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get("/users/profile"),
      api.get("/users/favorites"),
      api.get("/users/watchlist"),
      api.get("/users/watched"),
      api.get("/users/reviews"),
    ]).then((out) => {
      const pick = (i) => (out[i]?.status === "fulfilled" ? out[i].value : null);
      const p = pick(0);
      const fav = pick(1);
      const watch = pick(2);
      const watched = pick(3);
      const rev = pick(4);
      if (p?.data) setProfile(p.data);
      setFavCount(Array.isArray(fav?.data) ? fav.data.length : 0);
      setWatchCount(Array.isArray(watch?.data) ? watch.data.length : 0);
      setWatchedCount(Array.isArray(watched?.data) ? watched.data.length : 0);
      setMyReviews(Array.isArray(rev?.data) ? rev.data : []);
    }).finally(() => setLoading(false));
  }, []);

  return { profile, favCount, watchCount, watchedCount, myReviews, loading };
}
