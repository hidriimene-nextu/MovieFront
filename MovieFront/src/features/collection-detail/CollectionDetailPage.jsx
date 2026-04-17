// page une collection
import { useTranslation } from "react-i18next";
import CollectionDetailView from "./components/CollectionDetailView";
import { useCollectionDetail } from "./hooks/useCollectionDetail";
import { resolveTmdbImage } from "../../lib/tmdb";

export default function CollectionDetailPage() {
  const { t } = useTranslation("common");
  const s = useCollectionDetail();

  if (s.loading) return <div className="loading">{t("collections.loading")}</div>;
  if (!s.collection) return null;

  const heroImg =
    s.collection.cover_url ||
    resolveTmdbImage(s.movies[0]?.backdrop_path, "w780") ||
    resolveTmdbImage(s.movies[0]?.poster_path);

  return (
    <CollectionDetailView
      onBack={() => s.navigate(-1)}
      collection={s.collection}
      movies={s.movies}
      removingId={s.removingId}
      onRemoveMovie={s.handleRemoveMovie}
      heroImg={heroImg}
      showEdit={s.showEdit}
      onOpenEdit={() => s.setShowEdit(true)}
      onCloseEdit={() => s.setShowEdit(false)}
      onSaveEdit={s.handleUpdate}
      confirmDel={s.confirmDel}
      onOpenDeleteConfirm={() => s.setConfirmDel(true)}
      onCloseDeleteConfirm={() => s.setConfirmDel(false)}
      onConfirmDelete={s.handleDelete}
      toast={s.toast}
    />
  );
}
