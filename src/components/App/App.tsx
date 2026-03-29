import { fetchMovies } from "../../services/movieService";
import type { Movie } from "../../types/movie";
import SearchBar from "../SearchBar/SearchBar";
import { useEffect, useState } from "react";
import toast , { Toaster } from "react-hot-toast";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieGrid from "../MovieGrid/MovieGrid";
import MovieModal from "../MovieModal/MovieModal";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Pagination from "../Pagination/Pagination";

export default function App() {

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState('');

  const {data, isLoading, isError, isSuccess} = useQuery({
    queryKey: ['movies', query , currentPage],
    queryFn: () => fetchMovies(query , currentPage),
    enabled: query !=='',
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!isLoading && query !== "" && isSuccess && data?.results.length === 0) {
      toast.error("No movies found for your request.");
    }
  }, [data, query, isLoading, isSuccess]);

  const totalPages = data?.total_pages ?? 0;

  const handleSearch = (query: string) => {
    setQuery(query);
    setCurrentPage(1);
  }

  return (
    <>
      <SearchBar onSubmit={handleSearch}/>
      {totalPages > 1 && (
        <Pagination 
          totalPages={totalPages} 
          page={currentPage} 
          setPage={setCurrentPage} 
        />
      )}
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {data && data.results.length > 0 && <MovieGrid movies={data.results} onSelect={setSelectedMovie} />}
      <Toaster position="top-center" />
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
    </>
  )
}


