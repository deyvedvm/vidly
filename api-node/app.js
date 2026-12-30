import express from "express";

import cors from "./startup/cors.js";
import routes from "./startup/routes.js";

const app = express();

cors(app);
routes(app);

export default app;
