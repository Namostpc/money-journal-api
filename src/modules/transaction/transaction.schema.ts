import * as Joi from "joi";
import { paginationSchema } from "../../utils";

export const createTransactionSchema = Joi.object({
  account_id: Joi.number().integer().positive().required(),
  category_id: Joi.number().integer().positive().required(),
  amount: Joi.number().positive().precision(2).required(),
  date: Joi.string().isoDate().required(), // "2026-12-17"
  note: Joi.string().trim().max(500).optional(),
});


const filterKeys = {
    year: Joi.number().integer().min(2000).max(2100),
    month: Joi.number().integer().min(1).max(12),
    account_id: Joi.number().integer().positive(),
    category_id: Joi.number().integer().positive()
}

export const summarySchema = Joi.object(filterKeys).with("month", "year");
export const listTransactionSchema = paginationSchema.keys(filterKeys).with("month", "year");