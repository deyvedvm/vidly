import http from "./httpService";

export async function register({ username, password, name }) {
  const { headers } = await http.post("/users", {
    email: username,
    password,
    name,
  });
  return headers["x-auth-token"];
}

export async function getProfile() {
  const { data } = await http.get("/users/me");
  return data;
}
