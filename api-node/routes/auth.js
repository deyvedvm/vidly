import bcrypt from "bcrypt";
import express from "express";

import validate from "../middleware/validate.js";
import { User, loginValidator } from "../models/user.js";

const router = express.Router();

router.post("/", validate(loginValidator), async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(400).send("Invalid email or password.");

  const validPassword = await bcrypt.compare(req.body.password, user.password);
  if (!validPassword) return res.status(400).send("Invalid email or password.");

  res.send(user.generateAuthToken());
});

export default router;
