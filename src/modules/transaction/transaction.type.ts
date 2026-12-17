export interface CreateTransactionBody {
  account_id: number;
  category_id: number;
  amount: number;
  date: string;
  note?: string;
}