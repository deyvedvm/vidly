import http from "./httpService";

const apiEndpoint = "/movies";

function movieUrl(id) {
  return `${apiEndpoint}/${id}`;
}

export async function getMovies() {
  const { data } = await http.get(apiEndpoint);
  return data;
}

export async function getMovie(movieId) {
  const { data } = await http.get(movieUrl(movieId));
  return data;
}

export async function saveMovie({ _id, ...body }) {
  const { data } = _id
    ? await http.put(movieUrl(_id), body)
    : await http.post(apiEndpoint, body);
  return data;
}

export async function deleteMovie(movieId) {
  await http.delete(movieUrl(movieId));
}
