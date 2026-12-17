import { DataSource } from "typeorm";
import { config } from "./config";
import Fastify, { type FastifyError } from "fastify";
import { healthRoute, authRoute, accountRoute } from "./modules";
import { transactionRoute } from "./modules/transaction";
import { categoryRoute } from "./modules/category/category.route";
import * as Joi from 'joi'
import { AppError } from "./utils";
import multipart from "@fastify/multipart";
declare module "fastify" {
  interface FastifyInstance {
    db: DataSource;
  }
}

export function buildApp(db: DataSource) {
  const app = Fastify({ logger: { level: config.logLevel } });
  app.decorate("db", db);
  app.decorateRequest("auth", null);
  app.setValidatorCompiler(
    ({ schema }) =>
      (data) =>
        (schema as Joi.Schema).validate(data, {
          abortEarly: false,
          stripUnknown: true,
        }),
  );
  app.setErrorHandler((err: FastifyError, request, reply) => {
    if (Joi.isError(err)) {
      return reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request",
          details: err.details.map((d) => ({
            path: d.path.join("."),
            message: d.message,
          })),
        },
      });
    }
    if (err instanceof AppError) {
      return reply
        .status(err.statusCode)
        .send({
          error: { code: err.code, message: err.message, details: err.details },
        });
    }
    if (err.statusCode && err.statusCode < 500) {
      return reply
        .status(err.statusCode)
        .send({ error: { code: err.code, message: err.message } });
    }
    request.log.error(err);
    return reply
      .status(500)
      .send({ error: { code: "INTERNAL", message: "Internal server error" } });
  });

  app.setNotFoundHandler((request, reply) =>
    reply
      .status(404)
      .send({ error: { code: "NOT_FOUND", message: "Route not found" } }),
  );

  app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
  app.register(healthRoute);
  app.register(authRoute, {prefix: "/auth"});
  app.register(accountRoute, {prefix: "/account"});
  app.register(categoryRoute, {prefix: "/category"});
  app.register(transactionRoute, {prefix: "/transactions"});
  return app;
}
