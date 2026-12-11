export type TxType = 'income' | 'expense';
export type SortKey = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
export type Status = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Transaction {
  id: string;
  type: TxType;
  title: string;
  amount: number;
  category: string;
  date: string; // ISO string
  note?: string;
}

export type TransactionInput = Omit<Transaction, 'id'>;

export interface TxPage {
  items: Transaction[];
  total: number;
  page: number;
  pages: number;
}

export interface TxFilters {
  search: string;
  type: '' | TxType;
  category: string;
  from: string;
  to: string;
  sort: SortKey;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  percent: number;
}

export interface Summary {
  month: string;
  income: number;
  expense: number;
  balance: number;
  savingsRate: number;
  count: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
  count: number;
}

export interface MonthlyPoint {
  month: number;
  income: number;
  expense: number;
}

export interface DailyPoint {
  day: number;
  income: number;
  expense: number;
}
