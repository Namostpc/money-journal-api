import { DataSource } from "typeorm";
import { BodyRegister, BodyLogin } from "./auth.types";
import { PaginationParams, toSkipTake } from "../../utils";
import { MoreThan } from "typeorm";
import {
  AppError,
  generateToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../../utils";
import { Users, Session } from "../../entities";

export class AuthService {
  constructor(private readonly dataSource: DataSource) {}

  private get user() {
    return this.dataSource.getRepository(Users);
  }

  private get loginSession() {
    return this.dataSource.getRepository(Session);
  }

  async register(body: BodyRegister) {
    const checkExisting = await this.user.findOne({
      where: [
        {
          email: body.email,
        },
        { username: body.username },
      ],
    });

    if (checkExisting) {
      const existingField =
        checkExisting.email === body.email ? "email" : "username";
      throw new AppError(
        409,
        `email or username already exists`,
        `${existingField} already exists`,
      );
    }

    const saveUser = await this.user.save({
      email: body.email,
      username: body.username,
      password: await hashPassword(body.password),
    });

    const result = {
      id: saveUser.id,
      email: saveUser.email,
      username: saveUser.username,
      created_at: saveUser.created_at,
    };

    return result;
  }

  async login(body: BodyLogin, userAgent?: string) {
    const checkExisting = await this.user.findOne({
      where: [
        {
          email: body.identifier,
        },
        {
          username: body.identifier,
        },
      ],
    });

    if (
      !checkExisting ||
      !(await verifyPassword(body.password, checkExisting.password))
    ) {
      throw new AppError(
        401,
        "Invalid credentials",
        "Email or password is incorrect",
      );
    }

    const token = generateToken();
    const expireDate = new Date(Date.now() + 1000 * 60 * 60 * 24); // 1 day expiration

    await this.loginSession.save({
      user: checkExisting,
      token: hashToken(token),
      device_name: userAgent,
      expired_at: expireDate,
    });

    return { token, expireDate };
  }

  async listSession(
    userId: number,
    sessionId: number,
    pagination: PaginationParams,
  ) {
    const session = await this.loginSession.find({
      where: { user_id: userId, expired_at: MoreThan(new Date()) },
      order: { created_at: "DESC", id: "DESC" },
      ...toSkipTake(pagination),
    });

    return session.map((s) => ({
      id: s.id,
      device_name: s.device_name,
      created_at: s.created_at,
      expired_at: s.expired_at,
      current: s.id === sessionId,
    }));
  }

  async logout(sessionId: number) {
    await this.loginSession.delete({ id: sessionId });
  }

  async logoutAllDevice(userId: number) {
    await this.loginSession.delete({ user_id: userId });
  }
}
