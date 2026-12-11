import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import TransactionRow from '../components/TransactionRow';
import { LayoutContext } from '../components/Layout';
import { useFetch } from '../hooks/useFetch';
import { fetchAnalytics } from '../store/analyticsSlice';
import { deleteTransaction } from '../store/transactionsSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { Transaction, TxPage } from '../types';
import { categoryColor, EXPENSE_COLOR, INCOME_COLOR } from '../utils/constants';
import { currentMonth, formatCompact, formatINR, monthLabel, MONTHS } from '../utils/format';

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { openTransactionModal } = useOutletContext<LayoutContext>();
  const [month, setMonth] = useState(currentMonth);

  const version = useAppSelector((s) => s.transactions.version);
  const { summary, categories, monthly, daily, status, error } = useAppSelector((s) => s.analytics);

  // Re-load the aggregates when the month changes or any transaction is added/edited/deleted.
  useEffect(() => {
    dispatch(fetchAnalytics(month));
  }, [dispatch, month, version]);

  // Recent activity uses the generic useFetch hook.
  const recent = useFetch<TxPage>('/transactions', { limit: 5, sort: 'date_desc' }, [version]);

  const year = month.split('-')[0];
  const monthlyData = useMemo(() => monthly.map((p) => ({ ...p, name: MONTHS[p.month - 1] })), [monthly]);
  const categoryTotal = useMemo(() => categories.reduce((sum, c) => sum + c.total, 0), [categories]);
  const dailyData = useMemo(() => daily.map((d) => ({ ...d, name: String(d.day) })), [daily]);

  const handleDelete = (tx: Transaction) => {
    if (window.confirm(`Delete "${tx.title}"?`)) dispatch(deleteTransaction(tx.id));
  };

  const loading = status === 'loading' && !summary;
  const isEmpty = summary?.count === 0;

  return (
    <>
      <div className="sw-page-head">
        <div>
          <h1 className="h3 mb-0">Dashboard</h1>
          <p className="text-muted mb-0">{monthLabel(month)}</p>
        </div>
        <div className="sw-month">
          <label htmlFor="dash-month" className="visually-hidden">Month</label>
          <input id="dash-month" type="month" className="form-control" value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)} />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <Spinner />}

      {summary && (
        <>
          <section className="sw-stats" aria-label="Monthly summary">
            <StatCard label="Income" value={formatINR(summary.income)} tone="income" />
            <StatCard label="Expenses" value={formatINR(summary.expense)} tone="expense" />
            <StatCard label="Balance" value={formatINR(summary.balance)} tone={summary.balance < 0 ? 'expense' : 'neutral'} />
            <StatCard
              label="Savings rate"
              value={`${summary.savingsRate}%`}
              hint={summary.income > 0 ? 'of income kept this month' : 'No income logged yet'}
            />
          </section>

          {isEmpty && (
            <div className="sw-empty">
              <p className="mb-2 fw-medium">No transactions in {monthLabel(month)} yet.</p>
              <p className="text-muted mb-3">Add an income or expense and the charts below will fill in.</p>
              <button className="btn btn-primary" onClick={() => openTransactionModal()}>Add transaction</button>
            </div>
          )}

          <div className="row g-3 mt-1">
            <div className="col-12 col-lg-7">
              <section className="sw-panel">
                <h2 className="sw-panel-title">Income vs expenses in {year}</h2>
                <div className="sw-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#e3e9e7" />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                      <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={formatCompact} />
                      <Tooltip formatter={(v) => formatINR(Number(v))} cursor={{ fill: 'rgba(14,107,99,.06)' }} />
                      <Bar dataKey="income" name="Income" fill={INCOME_COLOR} radius={[3, 3, 0, 0]} maxBarSize={18} />
                      <Bar dataKey="expense" name="Expenses" fill={EXPENSE_COLOR} radius={[3, 3, 0, 0]} maxBarSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="sw-legend">
                  <span><i style={{ background: INCOME_COLOR }} />Income</span>
                  <span><i style={{ background: EXPENSE_COLOR }} />Expenses</span>
                </div>
              </section>
            </div>

            <div className="col-12 col-lg-5">
              <section className="sw-panel">
                <h2 className="sw-panel-title">Where the money went</h2>
                {categories.length === 0 ? (
                  <p className="text-muted mb-0">No expenses in {monthLabel(month)}.</p>
                ) : (
                  <div className="sw-donut">
                    <div className="sw-donut-chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={categories} dataKey="total" nameKey="category" innerRadius="58%" outerRadius="92%" paddingAngle={2} stroke="none">
                            {categories.map((c) => (
                              <Cell key={c.category} fill={categoryColor(c.category)} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v) => formatINR(Number(v))} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="sw-breakdown">
                      {categories.map((c) => (
                        <li key={c.category}>
                          <span><i style={{ background: categoryColor(c.category) }} />{c.category}</span>
                          <span className="sw-num">
                            {formatINR(c.total)} <small className="text-muted">{Math.round((c.total / categoryTotal) * 100)}%</small>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </div>

            <div className="col-12 col-lg-7">
              <section className="sw-panel">
                <h2 className="sw-panel-title">Daily spending in {monthLabel(month)}</h2>
                <div className="sw-chart sw-chart-sm">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#e3e9e7" />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} interval={2} />
                      <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={formatCompact} />
                      <Tooltip formatter={(v) => formatINR(Number(v))} labelFormatter={(d) => `Day ${d}`} />
                      <Area type="monotone" dataKey="expense" name="Expenses" stroke={EXPENSE_COLOR} fill={EXPENSE_COLOR} fillOpacity={0.12} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            <div className="col-12 col-lg-5">
              <section className="sw-panel">
                <div className="d-flex justify-content-between align-items-baseline">
                  <h2 className="sw-panel-title">Recent transactions</h2>
                  <Link to="/transactions" className="small">View all</Link>
                </div>
                {recent.loading && !recent.data ? (
                  <Spinner />
                ) : recent.error ? (
                  <p className="text-danger mb-0">{recent.error}</p>
                ) : recent.data && recent.data.items.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle sw-table mb-0">
                      <tbody>
                        {recent.data.items.map((tx) => (
                          <TransactionRow key={tx.id} tx={tx} onEdit={openTransactionModal} onDelete={handleDelete} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted mb-0">Nothing logged yet.</p>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </>
  );
}
