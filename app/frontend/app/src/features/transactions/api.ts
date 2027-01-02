import { api } from "../../shared/lib/apiClient";

/** Contrato conferido no repositório em 02/01/2027 (/transactions). */
export type TransactionType = "INCOME" | "EXPENSE";

export type Transaction = {
  id: number;
  type: TransactionType;
  description: string | null;
  amount: number;
  category: string | null;
  date: string; // yyyy-MM-dd
};

export type TransactionInput = {
  type: TransactionType;
  description?: string;
  amount: number;
  category?: string;
  date: string;
};

export type Summary = {
  totalTransactions: number;
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
};

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

function monthQuery(month: number, year: number, extra = "") {
  return `?month=${month}&year=${year}${extra}`;
}

export const transactionsApi = {
  list: (month: number, year: number, page = 0, size = 50) =>
    api<Page<Transaction>>(`/transactions${monthQuery(month, year, `&page=${page}&size=${size}`)}`),

  summary: (month: number, year: number) =>
    api<Summary>(`/transactions/summary${monthQuery(month, year)}`),

  create: (data: TransactionInput) =>
    api<Transaction>("/transactions", { method: "POST", body: data }),

  update: (id: number, data: TransactionInput) =>
    api<Transaction>(`/transactions/${id}`, { method: "PUT", body: data }),

  remove: (id: number) =>
    api<void>(`/transactions/${id}`, { method: "DELETE" }),
};
