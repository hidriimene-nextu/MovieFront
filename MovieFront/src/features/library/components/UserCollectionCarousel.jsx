// scroll horizontal des cartes collection
import UserCollectionListCard from "./UserCollectionListCard";
import { useCarouselArrows } from "../hooks/useCarouselArrows";

export default function UserCollectionCarousel({ collections, onDeleteRequest }) {
  const { trackRef, canPrev, canNext } = useCarouselArrows(collections);

  return (
    <div className="coll-carousel">
      <button
        type="button"
        className={`coll-carousel__arrow coll-carousel__arrow--prev${canPrev ? "" : " coll-carousel__arrow--hidden"}`}
        onClick={() => trackRef.current?.scrollBy({ left: -280, behavior: "smooth" })}
        aria-label="Précédent"
      >
        ‹
      </button>
      <div className="coll-carousel__track" ref={trackRef}>
        {collections.map((col) => (
          <UserCollectionListCard key={col.id} collection={col} onDeleteRequest={onDeleteRequest} />
        ))}
      </div>
      <button
        type="button"
        className={`coll-carousel__arrow coll-carousel__arrow--next${canNext ? "" : " coll-carousel__arrow--hidden"}`}
        onClick={() => trackRef.current?.scrollBy({ left: 280, behavior: "smooth" })}
        aria-label="Suivant"
      >
        ›
      </button>
    </div>
  );
}
