import { DataSource } from "typeorm";
import { Transactions, Accounts, Categories } from "../../entities";
import { AppError, PaginationParams, toSkipTake } from "../../utils";
import { CreateTransactionBody } from "./transaction.type";

export class TransactionService {
  constructor(private readonly dataSource: DataSource) {}

  private get transactionRepository() {
    return this.dataSource.getRepository(Transactions);
  }
  private get accountRepository() {
    return this.dataSource.getRepository(Accounts);
  }

  private get categoryRepository() {
    return this.dataSource.getRepository(Categories);
  }

  async createTransaction(userId: number, body: CreateTransactionBody) {
    const findAccount = await this.accountRepository.findOne({
      where: { id: body.account_id, user_id: userId },
    });
    const findCategory = await this.categoryRepository.findOne({
      where: { id: body.category_id, user_id: userId },
    });
    if (!findAccount) {
      throw new AppError(404, "NOT_FOUND", "Account not found");
    }
    if (!findCategory) {
      throw new AppError(404, "NOT_FOUND", "Category not found");
    }

    const transaction = this.transactionRepository.create({
      user_id: userId,
      account_id: body.account_id,
      category_id: body.category_id,
      amount: String(body.amount),
      date: body.date,
      note: body.note ?? null,
    });
    const savedTransaction = await this.transactionRepository.save(transaction);
    const resultFormat = {
      message: "Transaction created successfully",
      transaction: savedTransaction,
    };
    return resultFormat;
  }

  async getTransactionMe(userId: number, pagination: PaginationParams) {
    const existingTransaction = await this.transactionRepository.find({
      where: { user_id: userId },
      order: {
        created_at: "DESC",
        id: "DESC",
      },
      ...toSkipTake(pagination)
    });

    const resultFormat = {
      list_transaction: existingTransaction,
    };
    return resultFormat;
  }

  async deleteTransaction(userId: number, transactionId: number) {
    const existingTransaction = await this.transactionRepository.findOne({
      where: { id: transactionId, user_id: userId },
    });
    if (!existingTransaction) {
      throw new AppError(404, "NOT_FOUND", "Transaction not found");
    }
    await this.transactionRepository.delete(existingTransaction.id);
    return { message: "Transaction deleted successfully" };
  }
}
