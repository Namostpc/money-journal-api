import { Between, DataSource, FindOptionsWhere } from "typeorm";
import { Transactions, Accounts, Categories } from "../../entities";
import { AppError, toSkipTake, maskProfanity } from "../../utils";
import {
  CreateTransactionBody,
  SummaryFilter,
  TransactionFilter,
} from "./transaction.type";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

const SLIP_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
};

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
      amount: body.amount,
      date: body.date,
      note: body.note ? maskProfanity(body.note) : null,
    });
    const savedTransaction = await this.transactionRepository.save(transaction);
    const resultFormat = {
      message: "Transaction created successfully",
      transaction: savedTransaction,
    };
    return resultFormat;
  }

  async getTransactionMe(userId: number, filter: TransactionFilter) {
    const existingTransaction = await this.transactionRepository.find({
      where: this.buildWhere(userId, filter),
      order: {
        date: "DESC",
        id: "DESC",
      },
      ...toSkipTake(filter),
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

  async getSummary(userId: number, filter: SummaryFilter) {
    const where = this.buildWhere(userId, filter);
    const income =
      (await this.transactionRepository.sum("amount", {
        ...where,
        category: { type: "income" },
      })) ?? 0;
    const expense =
      (await this.transactionRepository.sum("amount", {
        ...where,
        category: { type: "expense" },
      })) ?? 0;
    return { income, expense, balance: Number((income - expense).toFixed(2)) };
  }
  private buildWhere(userId: number, f: SummaryFilter) {
    const where: FindOptionsWhere<Transactions> = { user_id: userId };
    if (f.account_id) where.account_id = f.account_id;
    if (f.category_id) where.category_id = f.category_id;
    if (f.year) {
      const from = f.month
        ? `${f.year}-${String(f.month).padStart(2, "0")}-01`
        : `${f.year}-01-01`;

      // 0 date is the last day of the month
      const to = f.month
        ? new Date(Date.UTC(f.year, f.month, 0)).toISOString().slice(0, 10)
        : `${f.year}-12-31`;
      where.date = Between(from, to);
    }
    return where;
  }

  async uploadSlip(userId: number, id: number, mimetype: string, data: Buffer) {
    const ext = SLIP_TYPES[mimetype];
    if (!ext)
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Slip must be a JPEG or PNG image",
      );

    const transaction = await this.transactionRepository.findOne({
      where: { id, user_id: userId },
    });
    if (!transaction)
      throw new AppError(404, "NOT_FOUND", "Transaction not found");

    await mkdir("uploads", { recursive: true });
    const slipPath = `uploads/${randomUUID()}.${ext}`;
    await writeFile(slipPath, data);

    transaction.slip_path = slipPath;
    await this.transactionRepository.save(transaction);
    return { message: "Slip uploaded successfully", slip_path: slipPath };
  }
}
