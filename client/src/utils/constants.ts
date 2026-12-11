import { TxFilters } from '../types';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Education',
  'Other',
];

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Gift', 'Other'];

export const ALL_CATEGORIES = Array.from(new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]));

const PALETTE = ['#0e6b63', '#e8a317', '#d9485b', '#3b6fb6', '#7a5ea8', '#5b8c3a', '#c26a2d', '#2f8f9d', '#8a8f98'];

export function categoryColor(category: string): string {
  const i = ALL_CATEGORIES.indexOf(category);
  return PALETTE[(i >= 0 ? i : ALL_CATEGORIES.length) % PALETTE.length];
}

export const INCOME_COLOR = '#1f8a5b';
export const EXPENSE_COLOR = '#d9485b';

export const PAGE_SIZE = 10;

export const DEFAULT_FILTERS: TxFilters = {
  search: '',
  type: '',
  category: '',
  from: '',
  to: '',
  sort: 'date_desc',
};

/** Drops empty values so the API never receives blank query params. */
export function cleanParams<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v != null)) as Partial<T>;
}
