import bcrypt from "bcrypt";
import config from "config";
import mongoose from "mongoose";

import { Customer } from "./models/customer.js";
import { Genre } from "./models/genre.js";
import { Movie } from "./models/movie.js";
import { Rental } from "./models/rental.js";
import { User } from "./models/user.js";

const genres = [
  {
    name: "Comedy",
    movies: [
      { title: "Airplane", numberInStock: 5, dailyRentalRate: 2 },
      { title: "The Hangover", numberInStock: 10, dailyRentalRate: 2 },
      { title: "Wedding Crashers", numberInStock: 15, dailyRentalRate: 2 },
    ],
  },
  {
    name: "Action",
    movies: [
      { title: "Die Hard", numberInStock: 5, dailyRentalRate: 2 },
      { title: "Terminator", numberInStock: 10, dailyRentalRate: 2 },
      { title: "The Avengers", numberInStock: 15, dailyRentalRate: 2 },
    ],
  },
  {
    name: "Romance",
    movies: [
      { title: "The Notebook", numberInStock: 5, dailyRentalRate: 2 },
      { title: "When Harry Met Sally", numberInStock: 10, dailyRentalRate: 2 },
      { title: "Pretty Woman", numberInStock: 15, dailyRentalRate: 2 },
    ],
  },
  {
    name: "Thriller",
    movies: [
      { title: "The Sixth Sense", numberInStock: 5, dailyRentalRate: 2 },
      { title: "Gone Girl", numberInStock: 10, dailyRentalRate: 2 },
      { title: "The Others", numberInStock: 15, dailyRentalRate: 2 },
    ],
  },
];

const customers = [
  { name: "Alice Johnson", phone: "555-0101", isGold: true },
  { name: "Brian Smith", phone: "555-0102" },
  { name: "Carla Mendes", phone: "555-0103" },
  { name: "Daniel Costa", phone: "555-0104", isGold: true },
];

// Local development only: the API has no route to create an admin.
const admin = { name: "Admin", email: "admin@vidly.com", password: "vidly123" };

if (process.env.NODE_ENV === "production")
  throw new Error("The seed erases data. It does not run in production.");

await mongoose.connect(config.get("db"), { serverSelectionTimeoutMS: 5000 });

// Resets the catalog, the customers and the rentals. Users are kept.
await Promise.all([
  Rental.deleteMany(),
  Movie.deleteMany(),
  Genre.deleteMany(),
  Customer.deleteMany(),
]);

for (const { name, movies } of genres) {
  const genre = await Genre.create({ name });
  await Movie.insertMany(
    movies.map((movie) => ({ ...movie, genre: { _id: genre._id, name } })),
  );
}

await Customer.insertMany(customers);

if (!(await User.exists({ email: admin.email })))
  await User.create({
    ...admin,
    password: await bcrypt.hash(admin.password, 10),
    isAdmin: true,
  });

await mongoose.disconnect();

console.info(`Done! Admin login: ${admin.email} / ${admin.password}`);
