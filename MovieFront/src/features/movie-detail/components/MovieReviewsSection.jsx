// section avis + hook liste
import ToastPopup from "../../../components/ToastPopup";
import MovieReviewsView from "./MovieReviewsView";
import { useMovieReviews } from "../hooks/useMovieReviews";

export default function MovieReviewsSection({ movieId, user }) {
  const props = useMovieReviews(movieId, user);
  const { toast, ...viewProps } = props;
  return (
    <>
      <MovieReviewsView {...viewProps} />
      <ToastPopup toast={toast} />
    </>
  );
}
