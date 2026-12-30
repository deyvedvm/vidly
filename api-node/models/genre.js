import Joi from "joi";
import mongoose from "mongoose";

export const genreSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 50,
  },
});

export const Genre = mongoose.model("Genre", genreSchema);

export const genreValidator = Joi.object({
  name: Joi.string().trim().min(5).max(50).required(),
});
