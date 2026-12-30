import winston from "winston";

export default function (error, req, res, next) {
  if (res.headersSent) return next(error);

  // Expected errors: HttpError, malformed JSON, body too large...
  if (error.status >= 400 && error.status < 500)
    return res.status(error.status).send(error.message);

  winston.error(error);
  res.status(500).send("Something failed.");
}
