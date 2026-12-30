import mongoose from "mongoose";
import request from "supertest";

import app from "../../app.js";
import { Customer } from "../../models/customer.js";
import { Movie } from "../../models/movie.js";
import { Rental } from "../../models/rental.js";
import { User } from "../../models/user.js";

describe("/api/rentals", () => {
  let token;
  let customer;
  let movie;
  let customerId;
  let movieId;

  const exec = (body = { customerId, movieId }) =>
    request(app).post("/api/rentals").set("x-auth-token", token).send(body);

  const stock = async () => (await Movie.findById(movie._id)).numberInStock;

  beforeEach(async () => {
    token = new User().generateAuthToken();
    customer = await Customer.create({ name: "12345", phone: "12345" });
    movie = await Movie.create({
      title: "12345",
      dailyRentalRate: 2,
      genre: { name: "12345" },
      numberInStock: 1,
    });
    customerId = customer.id;
    movieId = movie.id;
  });

  it("should return 401 if client is not logged in", async () => {
    token = "";

    expect((await exec()).status).toBe(401);
  });

  it("should return 400 if the body is invalid", async () => {
    expect((await exec({})).status).toBe(400);
    expect((await exec({ customerId: "1", movieId })).status).toBe(400);
  });

  it("should return 400 if the customer or the movie does not exist", async () => {
    const missing = new mongoose.Types.ObjectId().toString();

    const noCustomer = await exec({ customerId: missing, movieId });
    const noMovie = await exec({ customerId, movieId: missing });

    expect(noCustomer.text).toBe("Invalid customer.");
    expect(noMovie.text).toBe("Invalid movie.");
  });

  it("should save the rental and decrease the stock", async () => {
    const res = await exec();

    expect(res.status).toBe(200);
    expect(res.body.customer.name).toBe("12345");
    expect(await Rental.countDocuments()).toBe(1);
    expect(await stock()).toBe(0);
  });

  it("should return 400 if the movie is not in stock", async () => {
    await Movie.updateOne({ _id: movieId }, { numberInStock: 0 });

    const res = await exec();

    expect(res.status).toBe(400);
    expect(res.text).toBe("Movie not in stock.");
    expect(await Rental.countDocuments()).toBe(0);
  });

  it("should roll the stock back if the customer already has the movie", async () => {
    await Movie.updateOne({ _id: movieId }, { numberInStock: 5 });
    await exec();

    const res = await exec();

    expect(res.status).toBe(400);
    expect(await Rental.countDocuments()).toBe(1);
    expect(await stock()).toBe(4);
  });

  it("should rent the last copy only once under concurrent requests", async () => {
    const customers = await Customer.create(
      Array.from({ length: 5 }, (_, i) => ({
        name: `Customer ${i}`,
        phone: "12345",
      })),
    );

    const responses = await Promise.all(
      customers.map((c) => exec({ customerId: c.id, movieId })),
    );

    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([200, 400, 400, 400, 400]);
    expect(await Rental.countDocuments()).toBe(1);
    expect(await stock()).toBe(0);
  });

  it("should list the rentals, most recent first", async () => {
    const { body: rental } = await exec();

    const res = await request(app)
      .get("/api/rentals")
      .set("x-auth-token", token);

    expect(res.body.map((r) => r._id)).toEqual([rental._id]);
  });
});
