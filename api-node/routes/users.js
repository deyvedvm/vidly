import bcrypt from "bcrypt";
import express from "express";

import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { User, userValidator } from "../models/user.js";
import HttpError from "../utils/httpError.js";

const router = express.Router();
const DUPLICATE_KEY = 11000;

router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.user._id).select("-password -__v");
  if (!user) return res.status(404).send("The user was not found.");

  res.send(user);
});

router.post("/", validate(userValidator), async (req, res) => {
  const { name, email, password } = req.body;

  const user = new User({
    name,
    email,
    password: await bcrypt.hash(password, 10),
  });

  try {
    await user.save();
  } catch (error) {
    // The unique index on email also covers two simultaneous registrations.
    if (error.code === DUPLICATE_KEY)
      throw new HttpError(400, "User already registered.");
    throw error;
  }

  res
    .header("x-auth-token", user.generateAuthToken())
    .send({ _id: user._id, name: user.name, email: user.email });
});

export default router;
