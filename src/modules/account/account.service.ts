import { DataSource } from "typeorm";
import { AppError, PaginationParams, toSkipTake } from "../../utils";
import { CreateAccountBody } from "./account.type";

export class AccountService {
    constructor(
        private readonly dataSource: DataSource
    ) {}

    private get accountRepository() {
        return this.dataSource.getRepository("Accounts");
    }

    async listAccounts(userId: number, pagination: PaginationParams) {
        const queryAccount = await this.accountRepository.find({
            where: [{
                user_id: userId
            }],
            order: {
                created_at: "DESC",
                id: "DESC"
            },
            ...toSkipTake(pagination)
        });
        const resultFormat = {
            list_account: queryAccount
        }
        return resultFormat;
    }

    async createAccount(userId: number, body: CreateAccountBody) {
        const findExistingAccount = await this.accountRepository.findOne({
            where: {
                user_id: userId,
                name: body.name
            }
        });

        if (findExistingAccount) {
            throw new AppError(409, 'CONFLICT', 'Account with this name already exists');
        }

        const createAccount = this.accountRepository.create({
            user_id: userId,
            name: body.name
        });
        return this.accountRepository.save(createAccount);
    }
}