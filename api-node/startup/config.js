import config from "config";

export default function () {
  const key = config.get("jwtPrivateKey");

  if (!key) throw new Error("FATAL ERROR: jwtPrivateKey is not defined.");

  if (process.env.NODE_ENV === "production" && key === "unsecureKey")
    throw new Error("FATAL ERROR: set vidly_jwtPrivateKey in production.");
}
