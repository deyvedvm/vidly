import { Link } from "react-router";
import { toast } from "react-toastify";

import useFetch from "../hooks/useFetch";
import useTable from "../hooks/useTable";
import { deleteCustomer, getCustomers } from "../services/customerService";
import DataTable from "./common/dataTable";
import LoadStatus from "./common/loadStatus";

const Customers = () => {
  const { data: customers, error, setData: setCustomers } =
    useFetch(getCustomers);

  const table = useTable(customers ?? [], {
    searchPath: "name",
    sortColumn: { path: "name", order: "asc" },
    pageSize: 5,
  });

  if (!customers) return <LoadStatus error={error} />;

  const handleDelete = async (customer) => {
    setCustomers((current) => current.filter((c) => c._id !== customer._id));

    try {
      await deleteCustomer(customer._id);
    } catch (ex) {
      if (ex.response?.status === 404)
        return toast.error("This customer has already been deleted.");

      if (ex.response?.status < 500) toast.error(ex.response.data);
      setCustomers(() => customers);
    }
  };

  const columns = [
    {
      path: "name",
      label: "Name",
      content: (customer) => (
        <Link to={`/customers/${customer._id}`}>{customer.name}</Link>
      ),
    },
    { path: "phone", label: "Phone" },
    {
      path: "isGold",
      label: "Gold",
      content: (customer) => (customer.isGold ? "Yes" : "No"),
    },
    {
      path: "delete",
      content: (customer) => (
        <button
          type="button"
          onClick={() => handleDelete(customer)}
          className="btn btn-danger btn-sm"
        >
          Delete
        </button>
      ),
    },
  ];

  return (
    <>
      <h1>Customers</h1>
      <Link to="/customers/new" className="btn btn-primary my-3">
        New Customer
      </Link>
      <p>Showing {table.totalCount} customers in the database.</p>
      <DataTable table={table} columns={columns} />
    </>
  );
};

export default Customers;
