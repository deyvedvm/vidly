import { useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";

import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import useTable from "../hooks/useTable";
import { getGenres } from "../services/genreService";
import { deleteMovie, getMovies } from "../services/movieService";
import ListGroup from "./common/listGroup";
import LoadStatus from "./common/loadStatus";
import MoviesTable from "./moviesTable";

const allGenres = { _id: "", name: "All Genres" };

async function loadMovies() {
  const [genres, movies] = await Promise.all([getGenres(), getMovies()]);
  return { genres: [allGenres, ...genres], movies };
}

const Movies = () => {
  const { user } = useAuth();
  const { data, error, setData } = useFetch(loadMovies);
  const [selectedGenre, setSelectedGenre] = useState(allGenres);

  const movies = data?.movies ?? [];
  const moviesInGenre = selectedGenre._id
    ? movies.filter((m) => m.genre._id === selectedGenre._id)
    : movies;

  const table = useTable(moviesInGenre, {
    searchPath: "title",
    sortColumn: { path: "title", order: "asc" },
    pageSize: 4,
  });

  if (!data) return <LoadStatus error={error} />;

  const updateMovies = (update) =>
    setData((data) => ({ ...data, movies: update(data.movies) }));

  const handleLike = (movie) =>
    updateMovies((movies) =>
      movies.map((m) => (m._id === movie._id ? { ...m, liked: !m.liked } : m)),
    );

  const handleDelete = async (movie) => {
    const originalMovies = data.movies;
    updateMovies((movies) => movies.filter((m) => m._id !== movie._id));

    try {
      await deleteMovie(movie._id);
    } catch (ex) {
      // Already gone from the server: keep it out of the list.
      if (ex.response?.status === 404)
        return toast.error("This movie has already been deleted.");

      if (ex.response?.status < 500) toast.error(ex.response.data);
      updateMovies(() => originalMovies);
    }
  };

  const handleGenreSelect = (genre) => {
    setSelectedGenre(genre);
    table.handleSearch("");
  };

  const handleSearch = (query) => {
    setSelectedGenre(allGenres);
    table.handleSearch(query);
  };

  return (
    <div className="row">
      <div className="col-md-3 mb-3">
        <ListGroup
          items={data.genres}
          selectedItem={selectedGenre}
          onItemSelect={handleGenreSelect}
        />
      </div>

      <div className="col">
        {user && (
          <Link to="/movies/new" className="btn btn-primary mb-3">
            New Movie
          </Link>
        )}

        <p>Showing {table.totalCount} movies in the database.</p>

        <MoviesTable
          table={table}
          onSearch={handleSearch}
          onLike={handleLike}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default Movies;
