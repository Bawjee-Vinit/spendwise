import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Spinner from '../components/Spinner';
import { fetchBudgets, removeBudget, saveBudget, selectAllBudgets } from '../store/budgetsSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { Budget } from '../types';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import { currentMonth, formatINR, monthLabel } from '../utils/format';

function tone(percent: number) {
  if (percent >= 100) return 'danger';
  if (percent >= 80) return 'warning';
  return 'ok';
}

export default function Budgets() {
  const dispatch = useAppDispatch();
  const [month, setMonth] = useState(currentMonth);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [limit, setLimit] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const budgets = useAppSelector(selectAllBudgets);
  const { status, error } = useAppSelector((s) => s.budgets);
  const version = useAppSelector((s) => s.transactions.version);

  useEffect(() => {
    dispatch(fetchBudgets(month));
  }, [dispatch, month, version]);

  const sorted = useMemo(() => [...budgets].sort((a, b) => b.percent - a.percent), [budgets]);
  const totals = useMemo(
    () => budgets.reduce((t, b) => ({ limit: t.limit + b.limit, spent: t.spent + b.spent }), { limit: 0, spent: 0 }),
    [budgets]
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = Number(limit);
    if (!value || value <= 0) return setFormError('Enter a monthly limit greater than 0');
    setFormError(null);
    setSaving(true);
    try {
      await dispatch(saveBudget({ category, limit: value })).unwrap();
      setLimit('');
      dispatch(fetchBudgets(month));
    } catch (err) {
      setFormError(typeof err === 'string' ? err : 'Could not save the budget');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = useCallback(
    (b: Budget) => {
      if (window.confirm(`Remove the ${b.category} budget?`)) dispatch(removeBudget(b.id));
    },
    [dispatch]
  );

  const existing = budgets.find((b) => b.category === category);

  return (
    <>
      <div className="sw-page-head">
        <div>
          <h1 className="h3 mb-0">Budgets</h1>
          <p className="text-muted mb-0">Monthly limits by category. Spending shown for {monthLabel(month)}.</p>
        </div>
        <div className="sw-month">
          <label htmlFor="b-month" className="visually-hidden">Month</label>
          <input id="b-month" type="month" className="form-control" value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)} />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <form className="sw-panel" onSubmit={submit} noValidate>
            <h2 className="sw-panel-title">{existing ? `Update ${category} budget` : 'Set a budget'}</h2>
            {formError && <div className="alert alert-danger py-2">{formError}</div>}
            <div className="mb-3">
              <label className="form-label" htmlFor="b-cat">Category</label>
              <select id="b-cat" className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="b-limit">Monthly limit (₹)</label>
              <input id="b-limit" type="number" min="1" step="1" inputMode="numeric" className="form-control"
                placeholder={existing ? String(existing.limit) : 'e.g. 5000'} value={limit}
                onChange={(e) => setLimit(e.target.value)} />
            </div>
            <button className="btn btn-primary w-100" disabled={saving}>
              {saving ? 'Saving…' : existing ? 'Update budget' : 'Save budget'}
            </button>
          </form>
        </div>

        <div className="col-12 col-lg-8">
          {error && <div className="alert alert-danger">{error}</div>}
          {status === 'loading' && budgets.length === 0 ? (
            <Spinner />
          ) : sorted.length === 0 ? (
            <div className="sw-empty">
              <p className="mb-1 fw-medium">No budgets yet.</p>
              <p className="text-muted mb-0">Set a limit for a category on the left and you will see progress here.</p>
            </div>
          ) : (
            <>
              <div className="sw-panel mb-3">
                <div className="d-flex justify-content-between flex-wrap gap-1">
                  <span className="text-muted">Total across budgets</span>
                  <span className="sw-num fw-semibold">{formatINR(totals.spent)} of {formatINR(totals.limit)}</span>
                </div>
              </div>
              <ul className="sw-budget-list">
                {sorted.map((b) => {
                  const t = tone(b.percent);
                  const diff = b.limit - b.spent;
                  return (
                    <li key={b.id} className="sw-panel">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <div className="fw-semibold">{b.category}</div>
                          <div className="small text-muted sw-num">{formatINR(b.spent)} of {formatINR(b.limit)}</div>
                        </div>
                        <button className="btn btn-sm btn-link text-danger p-0" onClick={() => handleRemove(b)} aria-label={`Remove ${b.category} budget`}>
                          Remove
                        </button>
                      </div>
                      <div className="progress sw-progress my-2" role="progressbar" aria-valuenow={Math.min(b.percent, 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${b.category} budget used`}>
                        <div className={`progress-bar sw-bar-${t}`} style={{ width: `${Math.min(b.percent, 100)}%` }} />
                      </div>
                      <div className={`small sw-status-${t}`}>
                        {diff >= 0 ? `${formatINR(diff)} left (${b.percent}% used)` : `Over by ${formatINR(-diff)} (${b.percent}% used)`}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
