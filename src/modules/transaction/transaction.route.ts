import { FastifyPluginAsync } from "fastify";
import { createTransactionSchema } from "./transaction.schema";
import { authenticate } from "../auth/auth.hook";
import { TransactionService } from "./transaction.service";
import { CreateTransactionBody } from "./transaction.type";
import { paginationSchema, PaginationParams } from "../../utils";
import { idParamSchema } from "../account";

export const transactionRoute: FastifyPluginAsync = async (app) => {
  const transactionService = new TransactionService(app.db);
  app.post(
    "/create",
    { preHandler: authenticate, schema: { body: createTransactionSchema } },
    async (req, reply) => {
      const createTransaction = await transactionService.createTransaction(req.auth!.user.id, req.body as CreateTransactionBody);
      return reply.send(createTransaction);
    },
  );

  app.get('/me', { preHandler: authenticate, schema: { querystring: paginationSchema } }, async (req, reply) => {
    const transactions = await transactionService.getTransactionMe(req.auth!.user.id, req.query as PaginationParams);
    return reply.send(transactions);
  });

  app.delete('/:id', { preHandler: authenticate, schema: { params: idParamSchema } }, async (req, reply) => {
    const result = await transactionService.deleteTransaction(req.auth!.user.id, (req.params as { id: number }).id);
    return reply.send(result);
  });
};
