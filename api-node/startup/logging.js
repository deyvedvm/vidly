import winston from "winston";

const { combine, colorize, errors, json, simple, timestamp } = winston.format;

export default function () {
  const console = new winston.transports.Console({
    format: combine(colorize(), simple()),
  });
  const uncaught = new winston.transports.File({
    filename: "uncaughtExceptions.log",
  });

  winston.configure({
    format: combine(errors({ stack: true }), timestamp(), json()),
    transports: [
      console,
      new winston.transports.File({ filename: "logfile.log" }),
    ],
    exceptionHandlers: [console, uncaught],
    rejectionHandlers: [console, uncaught],
  });
}
