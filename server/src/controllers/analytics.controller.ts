import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Transaction } from '../models/Transaction';
import { monthRange, yearRange } from '../utils/dates';
import { analyticsQuerySchema } from '../utils/schemas';

type Totals = { _id: 'income' | 'expense'; total: number; count: number };

/** GET /api/analytics/summary?month=YYYY-MM -> income, expense, balance, savings rate */
export async function summary(req: Request, res: Response) {
  const { month } = analyticsQuerySchema.parse(req.query);
  const { start, end, key } = monthRange(month);

  const rows = await Transaction.aggregate<Totals>([
    { $match: { user: new Types.ObjectId(req.userId), date: { $gte: start, $lt: end } } },
    { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);

  const income = rows.find((r) => r._id === 'income')?.total ?? 0;
  const expense = rows.find((r) => r._id === 'expense')?.total ?? 0;
  const count = rows.reduce((n, r) => n + r.count, 0);

  res.json({
    month: key,
    income,
    expense,
    balance: income - expense,
    savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
    count,
  });
}

/** GET /api/analytics/by-category?month=YYYY-MM&type=expense -> category-wise summary */
export async function byCategory(req: Request, res: Response) {
  const { month, type } = analyticsQuerySchema.parse(req.query);
  const { start, end } = monthRange(month);

  const rows = await Transaction.aggregate<{ category: string; total: number; count: number }>([
    {
      $match: {
        user: new Types.ObjectId(req.userId),
        type: type ?? 'expense',
        date: { $gte: start, $lt: end },
      },
    },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, category: '$_id', total: 1, count: 1 } },
  ]);

  res.json(rows);
}

/** GET /api/analytics/monthly?year=YYYY -> date-wise summary, one point per month */
export async function monthly(req: Request, res: Response) {
  const { year } = analyticsQuerySchema.parse(req.query);
  const { start, end } = yearRange(year);

  const rows = await Transaction.aggregate<{ _id: { m: number; type: string }; total: number }>([
    { $match: { user: new Types.ObjectId(req.userId), date: { $gte: start, $lt: end } } },
    { $group: { _id: { m: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
  ]);

  const points = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, income: 0, expense: 0 }));
  for (const r of rows) {
    const p = points[r._id.m - 1];
    if (r._id.type === 'income') p.income = r.total;
    else p.expense = r.total;
  }
  res.json(points);
}

/** GET /api/analytics/daily?month=YYYY-MM -> date-wise summary, one point per day */
export async function daily(req: Request, res: Response) {
  const { month } = analyticsQuerySchema.parse(req.query);
  const { start, end, year, month: m } = monthRange(month);

  const rows = await Transaction.aggregate<{ _id: { d: number; type: string }; total: number }>([
    { $match: { user: new Types.ObjectId(req.userId), date: { $gte: start, $lt: end } } },
    { $group: { _id: { d: { $dayOfMonth: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
  ]);

  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const points = Array.from({ length: days }, (_, i) => ({ day: i + 1, income: 0, expense: 0 }));
  for (const r of rows) {
    const p = points[r._id.d - 1];
    if (r._id.type === 'income') p.income = r.total;
    else p.expense = r.total;
  }
  res.json(points);
}
