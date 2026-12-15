import { FastifyPluginAsync } from "fastify";
import { AccountService } from "./account.service";
import { authenticate } from "../auth/auth.hook";
import { PaginationParams, paginationSchema } from "../../utils";
import { CreateAccountBody } from "./account.type";

export const accountRoute: FastifyPluginAsync = async (app) => {
  const accountService = new AccountService(app.db);

  app.get('/me', { preHandler: authenticate, schema: {querystring: paginationSchema}}, async (req, reply) => {
    const accounts = await accountService.listAccounts(req.auth!.user.id, req.query as PaginationParams);
    return reply.send(accounts);
  });

  app.post('/create', { preHandler: authenticate }, async (req, reply) => {
    const createAccount = await accountService.createAccount(req.auth!.user.id, req.body as CreateAccountBody);
    return reply.send(createAccount);
  });
};
