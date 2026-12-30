import config from "config";
import winston from "winston";

import app from "./app.js";
import checkConfig from "./startup/config.js";
import connectToDb from "./startup/db.js";
import logging from "./startup/logging.js";

logging();
checkConfig();

if (await connectToDb()) {
  const port = config.get("port");

  app.listen(port, (error) => {
    if (error) throw error;
    winston.info(`Listening on port ${port}...`);
  });
}
