import http from "./httpService";

export async function getRentals() {
  const { data } = await http.get("/rentals");
  return data;
}

export async function saveRental({ customerId, movieId }) {
  const { data } = await http.post("/rentals", { customerId, movieId });
  return data;
}

export async function returnRental({ customer, movie }) {
  const { data } = await http.post("/returns", {
    customerId: customer._id,
    movieId: movie._id,
  });
  return data;
}
