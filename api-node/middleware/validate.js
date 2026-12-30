export default (schema) => (req, res, next) => {
  // Without a JSON body, Express 5 leaves req.body undefined.
  const { error, value } = schema.validate(req.body ?? {});
  if (error) return res.status(400).send(error.details[0].message);

  req.body = value;
  next();
};
