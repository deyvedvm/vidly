import Joi from "joi";

export default () => Joi.string().hex().length(24);
