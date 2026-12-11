/**
 * Demo data: creates demo@spendwise.app (password: Demo@1234) with ~6 months of
 * realistic transactions and a few budgets. Run with: npm run seed
 */
import mongoose from 'mongoose';
import { env } from './config/env';
import { User } from './models/User';
import { Transaction } from './models/Transaction';
import { Budget } from './models/Budget';

// Small deterministic PRNG so the demo data looks the same on every machine.
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(2026);
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.round(min + rand() * (max - min));

const EXPENSES: { title: string[]; category: string; min: number; max: number; perMonth: number }[] = [
  { title: ['Swiggy order', 'Zomato dinner', 'Chai & snacks', 'Grocery - DMart', 'Vegetables'], category: 'Food', min: 120, max: 1400, perMonth: 14 },
  { title: ['Auto fare', 'Petrol', 'Metro recharge', 'Uber ride'], category: 'Transport', min: 60, max: 900, perMonth: 8 },
  { title: ['Amazon order', 'Myntra shirt', 'Headphones', 'Shoes'], category: 'Shopping', min: 400, max: 4500, perMonth: 3 },
  { title: ['Electricity bill', 'Mobile recharge', 'Wi-Fi bill'], category: 'Bills', min: 300, max: 2200, perMonth: 3 },
  { title: ['Movie tickets', 'Netflix', 'Gaming top-up'], category: 'Entertainment', min: 150, max: 1200, perMonth: 3 },
  { title: ['Pharmacy', 'Doctor consultation'], category: 'Health', min: 200, max: 1500, perMonth: 1 },
  { title: ['Udemy course', 'Books'], category: 'Education', min: 400, max: 2500, perMonth: 1 },
];

async function seed() {
  await mongoose.connect(env.mongoUri);

  const old = await User.findOne({ email: 'demo@spendwise.app' });
  if (old) {
    await Transaction.deleteMany({ user: old._id });
    await Budget.deleteMany({ user: old._id });
    await User.deleteOne({ _id: old._id });
  }

  const user = await User.create({ name: 'Demo User', email: 'demo@spendwise.app', password: 'Demo@1234' });

  const now = new Date();
  const docs: Record<string, unknown>[] = [];

  for (let back = 5; back >= 0; back--) {
    const y = now.getUTCFullYear();
    const m = now.getUTCMonth() - back;
    const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const lastDay = back === 0 ? Math.max(1, now.getUTCDate()) : daysInMonth;
    const day = (d: number) => new Date(Date.UTC(y, m, Math.min(d, lastDay)));

    // Income
    if (back > 0 || now.getUTCDate() >= 1) {
      docs.push({ user: user._id, type: 'income', title: 'Monthly salary', amount: 52000, category: 'Salary', date: day(1) });
    }
    if (rand() > 0.4) {
      docs.push({ user: user._id, type: 'income', title: 'Freelance project', amount: between(4000, 12000), category: 'Freelance', date: day(between(8, 24)) });
    }
    // Fixed expense
    docs.push({ user: user._id, type: 'expense', title: 'House rent', amount: 12000, category: 'Rent', date: day(3) });

    // Variable expenses
    for (const e of EXPENSES) {
      const count = Math.max(0, e.perMonth + between(-1, 1));
      for (let i = 0; i < count; i++) {
        docs.push({
          user: user._id,
          type: 'expense',
          title: pick(e.title),
          amount: between(e.min, e.max),
          category: e.category,
          date: day(between(1, lastDay)),
        });
      }
    }
  }

  await Transaction.insertMany(docs);
  await Budget.insertMany([
    { user: user._id, category: 'Food', limit: 8000 },
    { user: user._id, category: 'Transport', limit: 3000 },
    { user: user._id, category: 'Shopping', limit: 5000 },
    { user: user._id, category: 'Entertainment', limit: 2000 },
  ]);

  console.log(`Seeded ${docs.length} transactions for demo@spendwise.app (password: Demo@1234)`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
