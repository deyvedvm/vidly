import mongoose from "mongoose";

export default function (req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id))
    return res.status(404).send("Invalid ID.");

  next();
}
