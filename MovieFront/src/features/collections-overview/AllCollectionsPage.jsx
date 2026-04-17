// toutes les collections
import CollectionsOverviewView from "./components/CollectionsOverviewView";
import { useCollectionsOverview } from "./hooks/useCollectionsOverview";

export default function AllCollectionsPage() {
  const s = useCollectionsOverview();

  return (
    <CollectionsOverviewView
      loading={s.loading}
      collections={s.collections}
      showModal={s.showModal}
      onOpenModal={() => s.setShowModal(true)}
      onCloseModal={() => s.setShowModal(false)}
      onSaveCollection={s.handleCreate}
      confirmDel={s.confirmDel}
      onRequestDelete={s.setConfirmDel}
      onCancelDelete={() => s.setConfirmDel(null)}
      onConfirmDelete={s.confirmDelete}
      toast={s.toast}
    />
  );
}
