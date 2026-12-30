import cors from "cors";

export default function (app) {
  // The web app reads the JWT from this header after registering a user.
  app.use(cors({ exposedHeaders: ["x-auth-token"] }));
}
