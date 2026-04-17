// liste de toutes les collections user
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useToast } from "../../../hooks/useToast";

export function useCollectionsOverview() {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);

  useEffect(() => {
    api
      .get("/users/collections")
      .then((res) => setCollections(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(data) {
    try {
      const res = await api.post("/users/collections", data);
      setCollections((prev) => [res.data, ...prev]);
      showToast(t("collections.toastCreated"), "success");
    } catch (e) {
      showToast(t("collections.toastCreateError"), "error");
      throw e;
    }
  }

  async function confirmDelete() {
    if (!confirmDel) return;
    try {
      await api.delete(`/users/collections/${confirmDel.id}`);
      setCollections((prev) => prev.filter((c) => c.id !== confirmDel.id));
      setConfirmDel(null);
      showToast(t("collections.toastDeleted"), "success");
    } catch {
      showToast(t("collections.toastDeleteError"), "error");
    }
  }

  return {
    collections,
    loading,
    showModal,
    setShowModal,
    confirmDel,
    setConfirmDel,
    handleCreate,
    confirmDelete,
    toast,
  };
}
