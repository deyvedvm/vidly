import express from "express";

import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import validateObjectId from "../middleware/validateObjectId.js";
import { Customer, customerValidator } from "../models/customer.js";

const router = express.Router();
const NOT_FOUND = "The customer with the given ID was not found.";

router.use(auth);

router.get("/", async (req, res) => {
  const customers = await Customer.find().select("-__v").sort("name");
  res.send(customers);
});

router.post("/", validate(customerValidator), async (req, res) => {
  const customer = await Customer.create(req.body);

  res.send(customer);
});

router.put(
  "/:id",
  [validateObjectId, validate(customerValidator)],
  async (req, res) => {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
    });
    if (!customer) return res.status(404).send(NOT_FOUND);

    res.send(customer);
  },
);

router.delete("/:id", validateObjectId, async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) return res.status(404).send(NOT_FOUND);

  res.send(customer);
});

router.get("/:id", validateObjectId, async (req, res) => {
  const customer = await Customer.findById(req.params.id).select("-__v");
  if (!customer) return res.status(404).send(NOT_FOUND);

  res.send(customer);
});

export default router;
