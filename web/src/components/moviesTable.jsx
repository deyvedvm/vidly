import { Link } from "react-router";

import useAuth from "../hooks/useAuth";
import DataTable from "./common/dataTable";
import Like from "./common/like";

const MoviesTable = ({ table, onSearch, onLike, onDelete }) => {
  const { user } = useAuth();

  const columns = [
    {
      path: "title",
      label: "Title",
      content: (movie) => (
        <Link to={`/movies/${movie._id}`}>{movie.title}</Link>
      ),
    },
    { path: "genre.name", label: "Genre" },
    { path: "numberInStock", label: "Stock" },
    { path: "dailyRentalRate", label: "Rate" },
    {
      path: "like",
      content: (movie) => (
        <Like onClick={() => onLike(movie)} liked={movie.liked} />
      ),
    },
  ];

  const deleteColumn = {
    path: "delete",
    content: (movie) => (
      <button
        type="button"
        onClick={() => onDelete(movie)}
        className="btn btn-danger btn-sm"
      >
        Delete
      </button>
    ),
  };

  if (user?.isAdmin) columns.push(deleteColumn);

  return <DataTable table={table} columns={columns} onSearch={onSearch} />;
};

export default MoviesTable;
