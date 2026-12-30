import express from "express";
import mongoose from "mongoose";

import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import validateObjectId from "../middleware/validateObjectId.js";
import { Customer } from "../models/customer.js";
import { Movie } from "../models/movie.js";
import { Rental, rentalValidator } from "../models/rental.js";
import HttpError from "../utils/httpError.js";

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  const rentals = await Rental.find().select("-__v").sort("-dateOut");
  res.send(rentals);
});

router.post("/", validate(rentalValidator), async (req, res) => {
  const { customerId, movieId } = req.body;

  // Saving the rental and updating the stock succeed or fail together. This used
  // to be Fawn's job; now it is a MongoDB transaction (it needs a replica set).
  const rental = await mongoose.connection.transaction(async (session) => {
    const customer = await Customer.findById(customerId).session(session);
    if (!customer) throw new HttpError(400, "Invalid customer.");

    const movie = await Movie.findById(movieId).session(session);
    if (!movie) throw new HttpError(400, "Invalid movie.");

    if (movie.numberInStock === 0)
      throw new HttpError(400, "Movie not in stock.");

    // Two requests for the same movie conflict here. MongoDB runs the second one
    // again, and it then sees the stock and the rental left by the first.
    await Movie.updateOne(
      { _id: movie._id },
      { $inc: { numberInStock: -1 } },
      { session },
    );

    const openRental = await Rental.exists({
      "customer._id": customer._id,
      "movie._id": movie._id,
      dateReturned: null,
    }).session(session);
    if (openRental)
      throw new HttpError(400, "The customer already has this movie.");

    const [rental] = await Rental.create(
      [
        {
          customer: {
            _id: customer._id,
            name: customer.name,
            phone: customer.phone,
            isGold: customer.isGold,
          },
          movie: {
            _id: movie._id,
            title: movie.title,
            dailyRentalRate: movie.dailyRentalRate,
          },
        },
      ],
      { session },
    );

    return rental;
  });

  res.send(rental);
});

router.get("/:id", validateObjectId, async (req, res) => {
  const rental = await Rental.findById(req.params.id).select("-__v");
  if (!rental)
    return res.status(404).send("The rental with the given ID was not found.");

  res.send(rental);
});

export default router;
