import config from "config";
import mongoose from "mongoose";
import winston from "winston";

winston.configure({ silent: true });

beforeAll(async () => {
  const db = config.get("db");
  // These tests erase collections. Never let them touch another database.
  if (!db.endsWith("_tests")) throw new Error(`Not a test database: ${db}`);

  await mongoose.connect(db, { serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
});

// Before, not after: an interrupted run may have left data behind.
beforeEach(async () => {
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.deleteMany()),
  );
});

afterAll(() => mongoose.disconnect());
