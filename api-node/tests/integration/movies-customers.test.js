import mongoose from "mongoose";
import request from "supertest";

import app from "../../app.js";
import { Genre } from "../../models/genre.js";
import { Movie } from "../../models/movie.js";
import { User } from "../../models/user.js";

const token = (isAdmin = false) => new User({ isAdmin }).generateAuthToken();
const send = (method, url, body, isAdmin) => {
  const req = request(app)[method](url);
  return req.set("x-auth-token", token(isAdmin)).send(body);
};

describe("/api/movies", () => {
  let genre;
  let body;

  beforeEach(async () => {
    genre = await Genre.create({ name: "Action" });
    body = {
      title: "Die Hard",
      genreId: genre.id,
      numberInStock: "5",
      dailyRentalRate: "2.5",
    };
  });

  it("should list the movies by title, without a login", async () => {
    await send("post", "/api/movies", body);
    await send("post", "/api/movies", { ...body, title: "Airplane" });

    const res = await request(app).get("/api/movies");

    expect(res.body.map((m) => m.title)).toEqual(["Airplane", "Die Hard"]);
  });

  it("should create a movie with a copy of the genre", async () => {
    const res = await send("post", "/api/movies", body);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      title: "Die Hard",
      genre: { _id: genre.id, name: "Action" },
      numberInStock: 5,
      dailyRentalRate: 2.5,
    });
  });

  it("should return 400 for an unknown genre", async () => {
    const genreId = new mongoose.Types.ObjectId().toString();

    const res = await send("post", "/api/movies", { ...body, genreId });

    expect(res.status).toBe(400);
  });

  it("should update a movie and return 404 for a missing one", async () => {
    const { body: movie } = await send("post", "/api/movies", body);
    const changed = { ...body, title: "Die Hard 2" };
    const missing = new mongoose.Types.ObjectId();

    const res = await send("put", `/api/movies/${movie._id}`, changed);

    expect(res.body.title).toBe("Die Hard 2");
    for (const id of [missing, "1"])
      expect((await send("put", `/api/movies/${id}`, changed)).status).toBe(
        404,
      );
  });

  it("should let only an admin delete a movie", async () => {
    const { body: movie } = await send("post", "/api/movies", body);
    const url = `/api/movies/${movie._id}`;

    expect((await send("delete", url)).status).toBe(403);
    expect((await send("delete", url, undefined, true)).status).toBe(200);
    expect(await Movie.countDocuments()).toBe(0);
  });
});

describe("/api/customers", () => {
  const customer = { name: "Alice Johnson", phone: "555-0101" };

  it("should return 401 if client is not logged in", async () => {
    expect((await request(app).get("/api/customers")).status).toBe(401);
  });

  it("should create, update, list and delete a customer", async () => {
    const { body: created } = await send("post", "/api/customers", customer);
    const url = `/api/customers/${created._id}`;
    expect(created.isGold).toBe(false);

    const updated = await send("put", url, { ...customer, isGold: true });
    expect(updated.body.isGold).toBe(true);

    const list = await send("get", "/api/customers");
    expect(list.body).toHaveLength(1);

    expect((await send("delete", url)).status).toBe(200);
    expect((await send("get", url)).status).toBe(404);
  });

  it("should return 400 if the customer is invalid", async () => {
    const res = await send("post", "/api/customers", { name: "Al" });

    expect(res.status).toBe(400);
  });
});
