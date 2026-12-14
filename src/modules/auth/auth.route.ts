import { FastifyPluginAsync } from "fastify";
import { AuthService } from "./auth.service";
import { bodyRegisterSchema, bodyLoginSchema } from "./auth.schema";
import { BodyLogin, BodyRegister } from "./auth.types";
import { authenticate } from "./auth.hook";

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
      const login = await service.login(req.body as BodyLogin, req.headers["user-agent"]);
      return reply.send(login);
    },
  );

  // preHandler is handling before going into the route handler.
  app.get("/me", { preHandler: authenticate }, async (req) => {
    const {id, username, email, created_at} = req.auth!.user
    return {id, username, email, created_at}
  });
};
