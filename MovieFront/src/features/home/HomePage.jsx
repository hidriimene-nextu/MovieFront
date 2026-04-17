// accueil : mode catalogue filtre ou mode netflix
import HomeSmartbarView from "./components/HomeSmartbarView";
import NetflixHomeView from "./components/NetflixHomeView";
import FilteredMovieResultsView from "./components/FilteredMovieResultsView";
import { useGenres } from "./hooks/useGenres";
import { useHomeFilterState } from "./hooks/useHomeFilterState";
import { useNetflixHomeData } from "./hooks/useNetflixHomeData";
import { useFilteredMovieList } from "./hooks/useFilteredMovieList";

export default function HomePage() {
  const genres = useGenres();
  const f = useHomeFilterState();
  const netflix = useNetflixHomeData(!f.isFiltered);
  const filtered = useFilteredMovieList(f.filters, f.isFiltered);

  return (
    <>
      <HomeSmartbarView
        search={f.search}
        onSearchChange={f.handleSearchInputChange}
        onClearSearch={f.handleClear}
        sort={f.sort}
        onSortChange={f.onSortSelectChange}
        rating={f.rating}
        onRatingChange={f.onRatingSelectChange}
        genre={f.genre}
        onGenreChange={f.onGenreSelectChange}
        genres={genres}
      />

      {f.isFiltered ? (
        <FilteredMovieResultsView
          error={filtered.error}
          total={filtered.total}
          loading={filtered.loading}
          movies={filtered.movies}
          loadingMore={filtered.loadingMore}
          sentinelRef={filtered.sentinelRef}
        />
      ) : (
        <NetflixHomeView loading={netflix.loading} error={netflix.error} data={netflix.data} />
      )}
    </>
  );
}
