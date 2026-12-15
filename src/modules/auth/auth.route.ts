import { FastifyPluginAsync } from "fastify";
import { AuthService } from "./auth.service";
import { bodyRegisterSchema, bodyLoginSchema } from "./auth.schema";
import { BodyLogin, BodyRegister } from "./auth.types";
import { authenticate } from "./auth.hook";
import { paginationSchema, PaginationParams } from "../../utils";

export const authRoute: FastifyPluginAsync = async (app) => {
  const service = new AuthService(app.db);

  app.post(
    "/register",
    {
      schema: {
        body: bodyRegisterSchema,
      },
    },
    async (req, reply) => {
      const user = await service.register(req.body as BodyRegister);
      return reply.status(201).send(user);
    },
  );

  app.post(
    "/login",
    {
      schema: {
        body: bodyLoginSchema,
      },
    },
    async (req, reply) => {
      const login = await service.login(
        req.body as BodyLogin,
        req.headers["user-agent"],
      );
      return reply.send(login);
    },
  );

  // preHandler is handling before going into the route handler.
  app.get("/me", { preHandler: authenticate }, async (req) => {
    const { id, username, email, created_at } = req.auth!.user;
    return { id, username, email, created_at };
  });

  app.get(
    "/sessions",
    { preHandler: authenticate, schema: { querystring: paginationSchema } },
    async (req) =>
      service.listSession(
        req.auth!.user.id,
        req.auth!.session.id,
        req.query as PaginationParams,
      ),
  );

  app.post('/logout', { preHandler: authenticate }, async (req) => {
    await service.logout(req.auth!.session.id);
    return {message: `Logged out successfully`};
  });

  app.post('/logout-all', { preHandler: authenticate }, async (req) => {
    await service.logoutAllDevice(req.auth!.user.id);
    return {message: `Logged out from all devices successfully`};
  });
};
