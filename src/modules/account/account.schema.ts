import * as Joi from "joi";

export const bodyCreateAccountSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
});

export const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});