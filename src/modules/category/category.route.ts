import { FastifyPluginAsync } from "fastify";
import { CategoryService } from "./category.service";
import { authenticate } from "../auth/auth.hook";
import { CategoryRequestBody } from "./category.type";
import {
  createCategorySchema,
} from "./category.schema";
import { PaginationParams, paginationSchema } from "../../utils";
import { idParamSchema } from "../account";

export const categoryRoute: FastifyPluginAsync = async (app) => {
  const categoryService = new CategoryService(app.db);

  app.get(
    "/",
    { preHandler: authenticate, schema: { querystring: paginationSchema } },
    async (req, reply) => {
      const categories = await categoryService.getAllCategories(
        req.auth!.user.id,
        req.query as PaginationParams,
      );
      return reply.send(categories);
    },
  );

  app.post(
    "/create",
    { preHandler: authenticate, schema: { body: createCategorySchema } },
    async (req, reply) => {
      const createCategory = await categoryService.createCategory(
        req.auth!.user.id,
        req.body as CategoryRequestBody,
      );
      return reply.send(createCategory);
    },
  );

  app.delete(
    "/:id",
    { preHandler: authenticate, schema: { params: idParamSchema } },
    async (req) =>
      categoryService.deleteCategory(
        req.auth!.user.id,
        (req.params as { id: number }).id,
      ),
  );
};
