// wrap reactions + hook
import ToastPopup from "../../../components/ToastPopup";
import ReviewReactionsView from "./ReviewReactionsView";
import { useReviewReaction } from "../hooks/useReviewReaction";

export default function ReviewReactions(props) {
  const r = useReviewReaction(props);
  return (
    <>
      <ReviewReactionsView
        likes={r.likes}
        dislikes={r.dislikes}
        mine={r.mine}
        busy={r.busy}
        disabled={r.disabledReactions}
        onLike={r.onLike}
        onDislike={r.onDislike}
        likeTitle={r.likeTitle}
        dislikeTitle={r.dislikeTitle}
      />
      <ToastPopup toast={r.toast} />
    </>
  );
}
