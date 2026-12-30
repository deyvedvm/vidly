import Joi from "joi";
import mongoose from "mongoose";

import objectId from "../utils/objectId.js";
import { genreSchema } from "./genre.js";

export const Movie = mongoose.model(
  "Movies",
  new mongoose.Schema({
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 255,
    },
    genre: {
      type: genreSchema,
      required: true,
    },
    numberInStock: {
      type: Number,
      required: true,
      min: 0,
      max: 255,
    },
    dailyRentalRate: {
      type: Number,
      required: true,
      min: 0,
      max: 255,
    },
  }),
);

export const movieValidator = Joi.object({
  title: Joi.string().trim().min(5).max(255).required(),
  genreId: objectId().required(),
  numberInStock: Joi.number().integer().min(0).max(255).required(),
  dailyRentalRate: Joi.number().min(0).max(255).required(),
});
