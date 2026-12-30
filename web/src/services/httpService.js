import axios from "axios";
import { toast } from "react-toastify";

import logger from "./logService";

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL });

http.interceptors.response.use(null, (error) => {
  const expectedError =
    error.response &&
    error.response.status >= 400 &&
    error.response.status < 500;

  if (!expectedError) {
    logger.log(`Logging the error: ${error}`);

    // The fixed id avoids one toast per request when the API is down.
    toast.error("An unexpected error occurred.", { toastId: "unexpected" });
  }

  return Promise.reject(error);
});

function setJwt(jwt) {
  if (jwt) http.defaults.headers.common["x-auth-token"] = jwt;
  else delete http.defaults.headers.common["x-auth-token"];
}

export default {
  get: http.get,
  post: http.post,
  put: http.put,
  delete: http.delete,
  setJwt,
};
