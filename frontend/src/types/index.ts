export interface User {
  id: number;
  name: string;
  email: string;
  avatar_url?: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface Expense {
  id: number;
  user_id: number;
  amount: number;
  category: string;
  description?: string;
  date: string;
  is_need: boolean;
  is_impulse: boolean;
  created_at: string;
}

export interface Budget {
  id: number;
  user_id: number;
  month: number;
  year: number;
  total_budget: number;
}

export interface CategoryBudget {
  id: number;
  user_id: number;
  month: number;
  year: number;
  category: string;
  budget_amount: number;
}

export interface Goal {
  id: number;
  user_id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  is_completed: boolean;
  emoji?: string;
  created_at: string;
}

export interface Debt {
  id: number;
  user_id: number;
  person_name: string;
  amount: number;
  is_owed_to_me: boolean;
  due_date?: string;
  notes?: string;
  is_settled: boolean;
  created_at: string;
}

export interface MonthlyStats {
  total_spent: number;
  total_budget: number;
  remaining: number;
  needs_total: number;
  wants_total: number;
  impulse_total: number;
  category_breakdown: Record<string, number>;
  budget_percentage: number;
}

export interface TrendPoint {
  month: number;
  year: number;
  spent: number;
  budget: number;
}

export const CATEGORIES = [
  { value: 'chocolate', label: 'Chocolate', emoji: '🍫' },
  { value: 'chips', label: 'Chips', emoji: '🍟' },
  { value: 'snacks', label: 'Snacks', emoji: '🍿' },
  { value: 'ice_cream', label: 'Ice Cream', emoji: '🍦' },
  { value: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { value: 'food', label: 'Food', emoji: '🍽️' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
  { value: 'bills', label: 'Bills', emoji: '📄' },
  { value: 'education', label: 'Education', emoji: '📚' },
  { value: 'medicine', label: 'Medicine', emoji: '💊' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎬' },
  { value: 'other', label: 'Other', emoji: '📦' },
];

export const getCategoryEmoji = (cat: string) =>
  CATEGORIES.find(c => c.value === cat)?.emoji || '💰';

export const getCategoryLabel = (cat: string) =>
  CATEGORIES.find(c => c.value === cat)?.label || cat;

export const IMPULSE_CATEGORIES = ['chocolate', 'chips', 'snacks', 'ice_cream', 'shopping', 'entertainment'];

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
