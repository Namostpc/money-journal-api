import type { preHandlerAsyncHookHandler } from "fastify";
import { MoreThan } from "typeorm";
import { Session, Users } from "../../entities";
import { AppError, hashToken } from "../../utils";

declare module "fastify" {
  interface FastifyRequest {
    auth: { user: Users; session: Session } | null;
  }
}

// use for protecting routes that require authentication
export const authenticate: preHandlerAsyncHookHandler = async (request) => {
  const header = request.headers.authorization;
  console.log("Authorization header:", header);
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) throw new AppError(401, "UNAUTHORIZED", "Missing token");

  const session = await request.server.db.getRepository(Session).findOne({
    where: { token: hashToken(token), expired_at: MoreThan(new Date()) },
    relations: { user: true },
  });
  if (!session) throw new AppError(401, "UNAUTHORIZED", "Invalid or expired token");

  request.auth = { user: session.user, session };
};