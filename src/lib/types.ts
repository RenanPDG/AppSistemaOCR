export type Expense = {
  id: string;
  amount: number;
  date: string; // ISO string
  description: string;
  method: 'ocr' | 'manual';
};
