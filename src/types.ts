/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
}

export interface CategorySummary {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface MonthlyStats {
  income: number;
  expense: number;
  balance: number;
  byCategory: CategorySummary[];
}

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'เงินเดือน', color: '#10B981', icon: 'Coins' },
  { id: 'business', label: 'ธุรกิจ / ค้าขาย', color: '#3B82F6', icon: 'Briefcase' },
  { id: 'investment', label: 'การลงทุน', color: '#8B5CF6', icon: 'TrendingUp' },
  { id: 'allowance', label: 'ผู้ปกครองให้ / ค่าขนม', color: '#EC4899', icon: 'Gift' },
  { id: 'other_income', label: 'อื่นๆ (รายรับ)', color: '#6B7280', icon: 'PlusCircle' },
];

export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'อาหารและเครื่องดื่ม', color: '#EF4444', icon: 'Utensils' },
  { id: 'travel', label: 'การเดินทาง / ค่าน้ำมัน', color: '#F59E0B', icon: 'Car' },
  { id: 'bills', label: 'ค่าที่พัก / บิล / สาธารณูปโภค', color: '#06B6D4', icon: 'Home' },
  { id: 'shopping', label: 'ช้อปปิ้ง', color: '#EC4899', icon: 'ShoppingBag' },
  { id: 'entertainment', label: 'ความบันเทิง / พักผ่อน', color: '#8B5CF6', icon: 'Tv' },
  { id: 'health', label: 'สุขภาพ / ยา', color: '#10B981', icon: 'HeartPulse' },
  { id: 'education', label: 'การศึกษา', color: '#3B82F6', icon: 'GraduationCap' },
  { id: 'other_expense', label: 'อื่นๆ (รายจ่าย)', color: '#6B7280', icon: 'MinusCircle' },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
