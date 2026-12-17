import { FastifyPluginAsync } from "fastify";
import {
  createTransactionSchema,
  listTransactionSchema,
  summarySchema,
} from "./transaction.schema";
import { authenticate } from "../auth/auth.hook";
import { TransactionService } from "./transaction.service";
import {
  CreateTransactionBody,
  SummaryFilter,
  TransactionFilter,
} from "./transaction.type";
import { idParamSchema } from "../account";
import { AppError } from "../../utils";

export const transactionRoute: FastifyPluginAsync = async (app) => {
  const transactionService = new TransactionService(app.db);
  app.post(
    "/create",
    { preHandler: authenticate, schema: { body: createTransactionSchema } },
    async (req, reply) => {
      const createTransaction = await transactionService.createTransaction(
        req.auth!.user.id,
        req.body as CreateTransactionBody,
      );
      return reply.send(createTransaction);
    },
  );

  app.get(
    "/me",
    {
      preHandler: authenticate,
      schema: { querystring: listTransactionSchema },
    },
    async (req, reply) => {
      const transactions = await transactionService.getTransactionMe(
        req.auth!.user.id,
        req.query as TransactionFilter,
      );
      return reply.send(transactions);
    },
  );

  app.delete(
    "/:id",
    { preHandler: authenticate, schema: { params: idParamSchema } },
    async (req, reply) => {
      const result = await transactionService.deleteTransaction(
        req.auth!.user.id,
        (req.params as { id: number }).id,
      );
      return reply.send(result);
    },
  );

  app.get(
    "/summary",
    { preHandler: authenticate, schema: { querystring: summarySchema } },
    async (req) =>
      transactionService.getSummary(
        req.auth!.user.id,
        req.query as SummaryFilter,
      ),
  );

  app.post(
    "/:id/slip",
    { preHandler: authenticate, schema: { params: idParamSchema } },
    async (req) => {
      const file = await req.file();
      if (!file)
        throw new AppError(400, "VALIDATION_ERROR", "Slip file is required");
      return transactionService.uploadSlip(
        req.auth!.user.id,
        (req.params as { id: number }).id,
        file.mimetype,
        await file.toBuffer(),
      );
    },
  );
};
