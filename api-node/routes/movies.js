import express from "express";

import admin from "../middleware/admin.js";
import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import validateObjectId from "../middleware/validateObjectId.js";
import { Genre } from "../models/genre.js";
import { Movie, movieValidator } from "../models/movie.js";
import HttpError from "../utils/httpError.js";

const router = express.Router();
const NOT_FOUND = "The movie with the given ID was not found.";

// The client sends a genreId; the movie stores a copy of the genre.
async function toMovie({ genreId, ...movie }) {
  const genre = await Genre.findById(genreId);
  if (!genre) throw new HttpError(400, "Invalid genre.");

  return { ...movie, genre: { _id: genre._id, name: genre.name } };
}

router.get("/", async (req, res) => {
  const movies = await Movie.find().select("-__v").sort("title");
  res.send(movies);
});

router.post("/", [auth, validate(movieValidator)], async (req, res) => {
  const movie = await Movie.create(await toMovie(req.body));

  res.send(movie);
});

router.put(
  "/:id",
  [auth, validateObjectId, validate(movieValidator)],
  async (req, res) => {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      await toMovie(req.body),
      { returnDocument: "after" },
    );
    if (!movie) return res.status(404).send(NOT_FOUND);

    res.send(movie);
  },
);

router.delete("/:id", [auth, admin, validateObjectId], async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) return res.status(404).send(NOT_FOUND);

  res.send(movie);
});

router.get("/:id", validateObjectId, async (req, res) => {
  const movie = await Movie.findById(req.params.id).select("-__v");
  if (!movie) return res.status(404).send(NOT_FOUND);

  res.send(movie);
});

export default router;
