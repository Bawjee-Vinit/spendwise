import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Transaction } from '../models/Transaction';
import { HttpError } from '../utils/httpError';
import { listQuerySchema } from '../utils/schemas';

type ListQuery = ReturnType<typeof listQuerySchema.parse>;

const SORTS: Record<ListQuery['sort'], Record<string, 1 | -1>> = {
  date_desc: { date: -1, _id: -1 },
  date_asc: { date: 1, _id: 1 },
  amount_desc: { amount: -1, _id: -1 },
  amount_asc: { amount: 1, _id: 1 },
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildFilter(userId: string, q: ListQuery) {
  const filter: Record<string, unknown> = { user: new Types.ObjectId(userId) };
  if (q.type) filter.type = q.type;
  if (q.category) filter.category = q.category;
  if (q.search) {
    const rx = { $regex: escapeRegex(q.search), $options: 'i' };
    filter.$or = [{ title: rx }, { note: rx }, { category: rx }];
  }
  if (q.from || q.to) {
    const range: Record<string, Date> = {};
    if (q.from) range.$gte = new Date(q.from);
    if (q.to) {
      const end = new Date(q.to);
      end.setUTCDate(end.getUTCDate() + 1); // make "to" inclusive
      range.$lt = end;
    }
    filter.date = range;
  }
  return filter;
}

/** GET /api/transactions  -> server-side pagination, search, filters, sorting */
export async function listTransactions(req: Request, res: Response) {
  const q = listQuerySchema.parse(req.query);
  const filter = buildFilter(req.userId!, q);

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort(SORTS[q.sort])
      .skip((q.page - 1) * q.limit)
      .limit(q.limit),
    Transaction.countDocuments(filter),
  ]);

  res.json({
    items,
    total,
    page: q.page,
    pages: Math.max(1, Math.ceil(total / q.limit)),
  });
}

export async function createTransaction(req: Request, res: Response) {
  const tx = await Transaction.create({ ...req.body, user: req.userId });
  res.status(201).json(tx);
}

export async function updateTransaction(req: Request, res: Response) {
  const tx = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!tx) throw new HttpError(404, 'Transaction not found');
  res.json(tx);
}

export async function deleteTransaction(req: Request, res: Response) {
  const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!tx) throw new HttpError(404, 'Transaction not found');
  res.json({ id: req.params.id });
}

const csvCell = (v: unknown) => {
  const s = String(v ?? '');
  // Prefix risky leading characters so spreadsheets don't treat the cell as a formula.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** GET /api/transactions/export -> CSV of everything matching the current filters */
export async function exportTransactions(req: Request, res: Response) {
  const q = listQuerySchema.parse(req.query);
  const rows = await Transaction.find(buildFilter(req.userId!, q)).sort(SORTS[q.sort]).lean();

  const header = ['Date', 'Type', 'Title', 'Category', 'Amount', 'Note'];
  const lines = rows.map((r) =>
    [r.date.toISOString().slice(0, 10), r.type, r.title, r.category, r.amount, r.note]
      .map(csvCell)
      .join(',')
  );
  const csv = [header.join(','), ...lines].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="spendwise-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.send(csv);
}
