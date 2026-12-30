import { Link } from "react-router";
import { toast } from "react-toastify";

import useFetch from "../hooks/useFetch";
import useTable from "../hooks/useTable";
import { getRentals, returnRental } from "../services/rentalService";
import DataTable from "./common/dataTable";
import LoadStatus from "./common/loadStatus";

const formatDate = (date) => new Date(date).toLocaleDateString();

const Rentals = () => {
  const { data: rentals, error, setData: setRentals } = useFetch(getRentals);

  const table = useTable(rentals ?? [], {
    searchPath: "customer.name",
    sortColumn: { path: "dateOut", order: "desc" },
    pageSize: 5,
  });

  if (!rentals) return <LoadStatus error={error} />;

  const handleReturn = async (rental) => {
    try {
      const returned = await returnRental(rental);

      setRentals((current) =>
        current.map((r) => (r._id === returned._id ? returned : r)),
      );
      toast.success(`${rental.movie.title} returned.`);
    } catch (ex) {
      if (ex.response?.status < 500) toast.error(ex.response.data);
    }
  };

  const columns = [
    { path: "customer.name", label: "Customer" },
    { path: "movie.title", label: "Movie" },
    {
      path: "dateOut",
      label: "Date Out",
      content: (rental) => formatDate(rental.dateOut),
    },
    {
      path: "dateReturned",
      label: "Returned",
      content: (rental) =>
        rental.dateReturned ? (
          formatDate(rental.dateReturned)
        ) : (
          <button
            type="button"
            onClick={() => handleReturn(rental)}
            className="btn btn-secondary btn-sm"
          >
            Return
          </button>
        ),
    },
    {
      path: "rentalFee",
      label: "Fee",
      content: (rental) =>
        rental.dateReturned && `$${rental.rentalFee.toFixed(2)}`,
    },
  ];

  return (
    <>
      <h1>Rentals</h1>
      <Link to="/rentals/new" className="btn btn-primary my-3">
        New Rental
      </Link>
      <p>Showing {table.totalCount} rentals in the database.</p>
      <DataTable table={table} columns={columns} />
    </>
  );
};

export default Rentals;
