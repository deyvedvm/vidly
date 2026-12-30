import Joi from "joi";
import { useNavigate } from "react-router";

import useFetch from "../hooks/useFetch";
import useForm from "../hooks/useForm";
import { getCustomers } from "../services/customerService";
import { getMovies } from "../services/movieService";
import { saveRental } from "../services/rentalService";
import Form from "./common/form";
import LoadStatus from "./common/loadStatus";
import Select from "./common/select";

const schema = Joi.object({
  customerId: Joi.string().required().label("Customer"),
  movieId: Joi.string().required().label("Movie"),
});

async function loadOptions() {
  const [customers, movies] = await Promise.all([getCustomers(), getMovies()]);

  return {
    customers,
    movies: movies
      .filter((movie) => movie.numberInStock > 0)
      .map(({ _id, title, numberInStock }) => ({
        _id,
        name: `${title} (${numberInStock} in stock)`,
      })),
  };
}

const RentalForm = () => {
  const navigate = useNavigate();
  const { data, error } = useFetch(loadOptions);
  const form = useForm({
    initialData: { customerId: "", movieId: "" },
    schema,
    onSubmit: async (rental) => {
      await saveRental(rental);
      navigate("/rentals");
    },
  });

  if (!data) return <LoadStatus error={error} />;

  return (
    <>
      <h1>Rental Form</h1>
      <Form form={form} submitLabel="Save">
        <Select
          {...form.field("customerId")}
          label="Customer"
          options={data.customers}
        />
        <Select
          {...form.field("movieId")}
          label="Movie"
          options={data.movies}
        />
      </Form>
    </>
  );
};

export default RentalForm;
