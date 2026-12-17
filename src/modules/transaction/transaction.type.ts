import { PaginationParams } from "../../utils";

export interface CreateTransactionBody {
  account_id: number;
  category_id: number;
  amount: number;
  date: string;
  note?: string;
}

export interface TransactionFilter extends PaginationParams {
  year?: number;
  month?: number;
  account_id?: number;
  category_id?: number;
}

export interface SummaryFilter {
  year?: number;
  month?: number;
  account_id?: number;
  category_id?: number;
}
export interface TransactionFilter extends PaginationParams, SummaryFilter {}
