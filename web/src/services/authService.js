import { jwtDecode } from "jwt-decode";

import http from "./httpService";

const tokenKey = "token";

http.setJwt(getJwt());

export async function login(email, password) {
  const { data: jwt } = await http.post("/auth", { email, password });

  loginWithJwt(jwt);
}

export function loginWithJwt(jwt) {
  localStorage.setItem(tokenKey, jwt);
  http.setJwt(jwt);
}

export function logout() {
  localStorage.removeItem(tokenKey);
  http.setJwt(null);
}

export function getCurrentUser() {
  try {
    return jwtDecode(getJwt());
  } catch {
    return null;
  }
}

export function getJwt() {
  return localStorage.getItem(tokenKey);
}

export default {
  login,
  logout,
  getCurrentUser,
  getJwt,
  loginWithJwt,
};
