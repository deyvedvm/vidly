import express from "express";
import mongoose from "mongoose";

import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { Movie } from "../models/movie.js";
import { Rental, rentalValidator } from "../models/rental.js";
import HttpError from "../utils/httpError.js";

const router = express.Router();

router.post("/", [auth, validate(rentalValidator)], async (req, res) => {
  const { customerId, movieId } = req.body;

  const rental = await mongoose.connection.transaction(async (session) => {
    const rental = await Rental.lookup(customerId, movieId).session(session);
    if (!rental) throw new HttpError(404, "Rental not found.");

    if (rental.dateReturned)
      throw new HttpError(400, "Return already processed.");

    rental.return();
    await rental.save({ session });

    await Movie.updateOne(
      { _id: movieId },
      { $inc: { numberInStock: 1 } },
      { session },
    );

    return rental;
  });

  res.send(rental);
});

export default router;
