import config from "config";
import Joi from "joi";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 50,
  },
  email: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 255,
    unique: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 1024,
  },
  isAdmin: Boolean,
});

userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      name: this.name,
      email: this.email,
      isAdmin: this.isAdmin,
    },
    config.get("jwtPrivateKey"),
  );
};

export const User = mongoose.model("User", userSchema);

export const userValidator = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().min(5).max(255).email().required(),
  password: Joi.string().min(5).max(255).required(),
});

export const loginValidator = Joi.object({
  email: Joi.string().trim().min(5).max(255).email().required(),
  password: Joi.string().min(5).max(255).required(),
});
