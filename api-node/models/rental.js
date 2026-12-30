import Joi from "joi";
import mongoose from "mongoose";

import objectId from "../utils/objectId.js";
import { customerSchema } from "./customer.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const rentalSchema = new mongoose.Schema({
  customer: {
    type: customerSchema,
    required: true,
  },
  movie: {
    type: new mongoose.Schema({
      title: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 255,
      },
      dailyRentalRate: {
        type: Number,
        required: true,
        min: 0,
        max: 255,
      },
    }),
    required: true,
  },
  dateOut: {
    type: Date,
    required: true,
    default: Date.now,
  },
  dateReturned: {
    type: Date,
  },
  rentalFee: {
    type: Number,
    min: 0,
  },
});

// The same customer can rent the same movie again after returning it. A missing
// dateReturned sorts first, so the open rental wins over the finished ones.
rentalSchema.statics.lookup = function (customerId, movieId) {
  return this.findOne({
    "customer._id": customerId,
    "movie._id": movieId,
  }).sort({ dateReturned: 1 });
};

rentalSchema.methods.return = function () {
  this.dateReturned = new Date();

  const rentalDays = Math.floor((this.dateReturned - this.dateOut) / DAY_IN_MS);
  this.rentalFee = rentalDays * this.movie.dailyRentalRate;
};

export const Rental = mongoose.model("Rental", rentalSchema);

export const rentalValidator = Joi.object({
  customerId: objectId().required(),
  movieId: objectId().required(),
});
