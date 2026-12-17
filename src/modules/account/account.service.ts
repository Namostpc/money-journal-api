import { DataSource } from "typeorm";
import {
  AppError,
  PaginationParams,
  toSkipTake,
  maskProfanity,
} from "../../utils";
import { CreateAccountBody } from "./account.type";
import { Accounts } from "../../entities";

export class AccountService {
  constructor(private readonly dataSource: DataSource) {}

  private get accountRepository() {
    return this.dataSource.getRepository(Accounts);
  }

  async listAccounts(userId: number, pagination: PaginationParams) {
    const queryAccount = await this.accountRepository.find({
      where: [
        {
          user_id: userId,
        },
      ],
      order: {
        created_at: "DESC",
        id: "DESC",
      },
      ...toSkipTake(pagination),
    });
    const resultFormat = {
      list_account: queryAccount,
    };
    return resultFormat;
  }

  async createAccount(userId: number, body: CreateAccountBody) {
    const maskedName = maskProfanity(body.name);
    const findExistingAccount = await this.accountRepository.findOne({
      where: {
        user_id: userId,
        name: maskedName,
      },
    });

    if (findExistingAccount) {
      throw new AppError(
        409,
        "CONFLICT",
        "Account with this name already exists",
      );
    }
    const createAccount = this.accountRepository.create({
      user_id: userId,
      name: maskedName,
    });
    return this.accountRepository.save(createAccount);
  }

  async deleteAccount(userId: number, id: number) {
    const { affected } = await this.accountRepository.delete({
      id,
      user_id: userId,
    });
    if (!affected) throw new AppError(404, "NOT_FOUND", "Account not found");
    return { message: "Account deleted successfully" };
  }
}
