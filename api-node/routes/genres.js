import express from "express";

import admin from "../middleware/admin.js";
import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import validateObjectId from "../middleware/validateObjectId.js";
import { Genre, genreValidator } from "../models/genre.js";

const router = express.Router();
const NOT_FOUND = "The genre with the given ID was not found.";

router.get("/", async (req, res) => {
  const genres = await Genre.find().select("-__v").sort("name");
  res.send(genres);
});

router.post("/", [auth, validate(genreValidator)], async (req, res) => {
  const genre = await Genre.create(req.body);

  res.send(genre);
});

router.put(
  "/:id",
  [auth, validateObjectId, validate(genreValidator)],
  async (req, res) => {
    const genre = await Genre.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
    });
    if (!genre) return res.status(404).send(NOT_FOUND);

    res.send(genre);
  },
);

router.delete("/:id", [auth, admin, validateObjectId], async (req, res) => {
  const genre = await Genre.findByIdAndDelete(req.params.id);
  if (!genre) return res.status(404).send(NOT_FOUND);

  res.send(genre);
});

router.get("/:id", validateObjectId, async (req, res) => {
  const genre = await Genre.findById(req.params.id).select("-__v");
  if (!genre) return res.status(404).send(NOT_FOUND);

  res.send(genre);
});

export default router;
