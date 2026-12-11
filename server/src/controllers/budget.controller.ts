import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Budget } from '../models/Budget';
import { Transaction } from '../models/Transaction';
import { HttpError } from '../utils/httpError';
import { monthRange } from '../utils/dates';
import { analyticsQuerySchema } from '../utils/schemas';

/** GET /api/budgets?month=YYYY-MM -> budgets with how much has been spent that month */
export async function listBudgets(req: Request, res: Response) {
  const { month } = analyticsQuerySchema.parse(req.query);
  const { start, end, key } = monthRange(month);
  const userId = new Types.ObjectId(req.userId);

  const [budgets, spend] = await Promise.all([
    Budget.find({ user: userId }).sort({ category: 1 }),
    Transaction.aggregate<{ _id: string; spent: number }>([
      { $match: { user: userId, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } },
    ]),
  ]);

  const spentBy = new Map(spend.map((s) => [s._id, s.spent]));
  const items = budgets.map((b) => {
    const spent = spentBy.get(b.category) ?? 0;
    return {
      id: b.id as string,
      category: b.category,
      limit: b.limit,
      spent,
      percent: Math.round((spent / b.limit) * 100),
    };
  });

  res.json({ month: key, items });
}

/** POST /api/budgets -> create or update the budget for a category */
export async function saveBudget(req: Request, res: Response) {
  const { category, limit } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { user: req.userId, category },
    { limit },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.status(201).json({ id: budget.id, category: budget.category, limit: budget.limit });
}

export async function deleteBudget(req: Request, res: Response) {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!budget) throw new HttpError(404, 'Budget not found');
  res.json({ id: req.params.id });
}
