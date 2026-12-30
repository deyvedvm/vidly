import Joi from "joi";
import mongoose from "mongoose";

export const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 50,
  },
  isGold: {
    type: Boolean,
    default: false,
  },
  phone: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 50,
  },
});

export const Customer = mongoose.model("Customer", customerSchema);

export const customerValidator = Joi.object({
  name: Joi.string().trim().min(5).max(50).required(),
  phone: Joi.string().trim().min(5).max(50).required(),
  isGold: Joi.boolean().default(false),
});
