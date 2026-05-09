export interface Canteen {
  id: string;
  name: string;
  created_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  unit: string;
  phone: string | null;
  balance: number;
  last_transaction_at: string | null;
  canteen_id: string | null;
  created_at: string;
}

export type TransactionType = 'debt' | 'payment';

export interface Transaction {
  id: string;
  customer_id: string;
  type: TransactionType;
  amount: number;
  note: string | null;
  created_at: string;
}

export interface CustomerDebtSummary {
  customer_id: string;
  full_name: string;
  unit: string;
  total_debt: number;
  last_transaction_at: string | null;
  canteen_id: string | null;
}
