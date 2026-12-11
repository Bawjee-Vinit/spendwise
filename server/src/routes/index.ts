import { Router } from 'express';
import { protect } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler as h } from '../utils/asyncHandler';
import { budgetSchema, loginSchema, registerSchema, transactionSchema } from '../utils/schemas';
import * as auth from '../controllers/auth.controller';
import * as tx from '../controllers/transaction.controller';
import * as budget from '../controllers/budget.controller';
import * as analytics from '../controllers/analytics.controller';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Auth
router.post('/auth/register', validateBody(registerSchema), h(auth.register));
router.post('/auth/login', validateBody(loginSchema), h(auth.login));
router.get('/auth/me', protect, h(auth.me));

// Transactions (all protected)
router.get('/transactions', protect, h(tx.listTransactions));
router.get('/transactions/export', protect, h(tx.exportTransactions));
router.post('/transactions', protect, validateBody(transactionSchema), h(tx.createTransaction));
router.put('/transactions/:id', protect, validateBody(transactionSchema), h(tx.updateTransaction));
router.delete('/transactions/:id', protect, h(tx.deleteTransaction));

// Budgets
router.get('/budgets', protect, h(budget.listBudgets));
router.post('/budgets', protect, validateBody(budgetSchema), h(budget.saveBudget));
router.delete('/budgets/:id', protect, h(budget.deleteBudget));

// Analytics
router.get('/analytics/summary', protect, h(analytics.summary));
router.get('/analytics/by-category', protect, h(analytics.byCategory));
router.get('/analytics/monthly', protect, h(analytics.monthly));
router.get('/analytics/daily', protect, h(analytics.daily));

export default router;
