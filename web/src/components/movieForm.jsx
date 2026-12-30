import Joi from "joi";
import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";

import useFetch from "../hooks/useFetch";
import useForm from "../hooks/useForm";
import { getGenres } from "../services/genreService";
import { getMovie, saveMovie } from "../services/movieService";
import Form from "./common/form";
import Input from "./common/input";
import LoadStatus from "./common/loadStatus";
import Select from "./common/select";

const schema = Joi.object({
  _id: Joi.string(),
  title: Joi.string().required().min(5).max(255).label("Title"),
  genreId: Joi.string().required().label("Genre"),
  numberInStock: Joi.number()
    .required()
    .integer()
    .min(0)
    .max(100)
    .label("Number in Stock"),
  dailyRentalRate: Joi.number()
    .required()
    .min(0)
    .max(10)
    .label("Daily Rental Rate"),
});

const newMovie = {
  title: "",
  genreId: "",
  numberInStock: "",
  dailyRentalRate: "",
};

const mapToViewModel = (movie) => ({
  _id: movie._id,
  title: movie.title,
  genreId: movie.genre._id,
  numberInStock: movie.numberInStock,
  dailyRentalRate: movie.dailyRentalRate,
});

const MovieFields = ({ movie, genres }) => {
  const navigate = useNavigate();
  const form = useForm({
    initialData: movie,
    schema,
    onSubmit: async (data) => {
      await saveMovie(data);
      navigate("/movies");
    },
  });

  return (
    <Form form={form} submitLabel="Save">
      <Input {...form.field("title")} label="Title" />
      <Select {...form.field("genreId")} label="Genre" options={genres} />
      <Input
        {...form.field("numberInStock")}
        label="Number in Stock"
        type="number"
      />
      <Input
        {...form.field("dailyRentalRate")}
        label="Rate"
        type="number"
        step="0.1"
      />
    </Form>
  );
};

const MovieForm = () => {
  const { id } = useParams();

  const loadMovie = useCallback(async () => {
    const [genres, movie] = await Promise.all([
      getGenres(),
      id === "new" ? newMovie : getMovie(id).then(mapToViewModel),
    ]);
    return { genres, movie };
  }, [id]);

  const { data, error } = useFetch(loadMovie);

  if (!data) return <LoadStatus error={error} />;

  return (
    <>
      <h1>Movie Form</h1>
      <MovieFields {...data} />
    </>
  );
};

export default MovieForm;
