export interface User {
  id: string;
  username: string;
  business_name: string;
  email: string;
}
export interface Tokens {
  accessToken: string;
  refreshToken: string;
}
export interface Session extends Tokens {
  user: User;
}
export interface Contact {
  id: string;
  name: string;
  folder_id: string | null;
  phone: string | null;
  note: string | null;
}
export interface Folder {
  id: string;
  name: string;
}
export interface Debt {
  id: string;
  contact_id: string;
  contact_name: string;
  folder_id: string | null;
  direction: 'they_owe_me' | 'i_owe_them';
  status: 'paid' | 'pending' | 'partial';
  amount: number;
  paid: number;
  description: string | null;
  due_date: string | null;
  created_at: string;
}

export type Credentials = { username: string; password: string };
export type Registration = Credentials & { email: string; business_name: string };
export type NewDebt = Pick<Debt, 'contact_id' | 'amount' | 'direction'> & {
  currency: string;
  description?: string;
  due_date?: string;
};
export type NewContact = { name: string; phone?: string; note?: string; folder_id?: string };
export type PaymentInput = { id: string; amount: number; paid_at: string; note?: string };
export interface Summary {
  outstanding: { they_owe_me: number; i_owe_them: number; net_balance: number };
  recent_payments: {
    id: string;
    contact_name: string;
    amount: number;
    paid_at: string;
    direction: Debt['direction'];
  }[];
}
