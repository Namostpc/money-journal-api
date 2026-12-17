import * as Joi from "joi";

export const createTransactionSchema = Joi.object({
  account_id: Joi.number().integer().positive().required(),
  category_id: Joi.number().integer().positive().required(),
  amount: Joi.number().positive().precision(2).required(),
  date: Joi.string().isoDate().required(), // "2026-12-17"
  note: Joi.string().trim().max(500).optional(),
});
