import config from "config";
import mongoose from "mongoose";
import winston from "winston";

export default async function () {
  const db = config.get("db");

  try {
    await mongoose.connect(db, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    winston.error(`${error.message}. Is mongo-local running?`);
    process.exitCode = 1;
    return false;
  }

  winston.info(`Connected to ${mongoose.connection.name}...`);
  return true;
}
