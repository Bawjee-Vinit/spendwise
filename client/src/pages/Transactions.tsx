import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import TransactionRow from '../components/TransactionRow';
import { LayoutContext } from '../components/Layout';
import { api, errorMessage } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';
import { usePagination } from '../hooks/usePagination';
import { deleteTransaction, fetchTransactions, selectAllTransactions } from '../store/transactionsSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { SortKey, Transaction, TxFilters } from '../types';
import { ALL_CATEGORIES, cleanParams, DEFAULT_FILTERS, PAGE_SIZE } from '../utils/constants';

export default function Transactions() {
  const dispatch = useAppDispatch();
  const { openTransactionModal } = useOutletContext<LayoutContext>();

  const [filters, setFilters] = useState<TxFilters>(DEFAULT_FILTERS);
  const [actionError, setActionError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const items = useAppSelector(selectAllTransactions);
  const { status, error, pages, total, version } = useAppSelector((s) => s.transactions);
  const { page, reset, next, prev, canPrev, canNext } = usePagination(pages);

  // Debounced search: we only hit the API 400ms after the user stops typing.
  const debouncedSearch = useDebounce(filters.search, 400);
  useEffect(() => reset(), [debouncedSearch, reset]);

  useEffect(() => {
    dispatch(fetchTransactions({ page, limit: PAGE_SIZE, filters: { ...filters, search: debouncedSearch } }));
    // `filters.search` is intentionally replaced by its debounced value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, page, debouncedSearch, filters.type, filters.category, filters.from, filters.to, filters.sort, version]);

  const setFilter = useCallback(
    <K extends keyof TxFilters>(key: K, value: TxFilters[K]) => {
      setFilters((f) => ({ ...f, [key]: value }));
      if (key !== 'search') reset();
    },
    [reset]
  );

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    reset();
  };

  const hasFilters = useMemo(
    () => Boolean(filters.search || filters.type || filters.category || filters.from || filters.to),
    [filters]
  );

  const handleDelete = useCallback(
    async (tx: Transaction) => {
      if (!window.confirm(`Delete "${tx.title}"?`)) return;
      setActionError(null);
      try {
        await dispatch(deleteTransaction(tx.id)).unwrap();
      } catch (e) {
        setActionError(typeof e === 'string' ? e : 'Could not delete the transaction');
      }
    },
    [dispatch]
  );

  const exportCsv = async () => {
    setExporting(true);
    setActionError(null);
    try {
      const params = cleanParams({ ...filters, search: debouncedSearch });
      const res = await api.get<Blob>('/transactions/export', { params, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `spendwise-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <div className="sw-page-head">
        <div>
          <h1 className="h3 mb-0">Transactions</h1>
          <p className="text-muted mb-0">{total} {total === 1 ? 'entry' : 'entries'}{hasFilters ? ' match your filters' : ''}</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={exportCsv} disabled={exporting || total === 0}>
            {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
          <button className="btn btn-primary" onClick={() => openTransactionModal()}>Add transaction</button>
        </div>
      </div>

      <section className="sw-panel sw-filters" aria-label="Filters">
        <div className="row g-2">
          <div className="col-12 col-md-4">
            <label className="form-label small" htmlFor="f-search">Search</label>
            <input id="f-search" className="form-control" placeholder="Title, note or category" value={filters.search}
              onChange={(e) => setFilter('search', e.target.value)} />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small" htmlFor="f-type">Type</label>
            <select id="f-type" className="form-select" value={filters.type} onChange={(e) => setFilter('type', e.target.value as TxFilters['type'])}>
              <option value="">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small" htmlFor="f-cat">Category</label>
            <select id="f-cat" className="form-select" value={filters.category} onChange={(e) => setFilter('category', e.target.value)}>
              <option value="">All categories</option>
              {ALL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small" htmlFor="f-sort">Sort by</label>
            <select id="f-sort" className="form-select" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value as SortKey)}>
              <option value="date_desc">Newest first</option>
              <option value="date_asc">Oldest first</option>
              <option value="amount_desc">Amount: high to low</option>
              <option value="amount_asc">Amount: low to high</option>
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small" htmlFor="f-from">From</label>
            <input id="f-from" type="date" className="form-control" value={filters.from} max={filters.to || undefined}
              onChange={(e) => setFilter('from', e.target.value)} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small" htmlFor="f-to">To</label>
            <input id="f-to" type="date" className="form-control" value={filters.to} min={filters.from || undefined}
              onChange={(e) => setFilter('to', e.target.value)} />
          </div>
          {hasFilters && (
            <div className="col-12 col-md-auto d-flex align-items-end">
              <button className="btn btn-link px-0" onClick={clearFilters}>Clear filters</button>
            </div>
          )}
        </div>
      </section>

      {(error || actionError) && <div className="alert alert-danger mt-3">{error ?? actionError}</div>}

      <section className="sw-panel p-0 mt-3">
        {status === 'loading' && items.length === 0 ? (
          <Spinner />
        ) : items.length === 0 && status !== 'idle' ? (
          <div className="sw-empty border-0">
            <p className="mb-2 fw-medium">{hasFilters ? 'No transactions match these filters.' : 'No transactions yet.'}</p>
            {hasFilters ? (
              <button className="btn btn-outline-secondary" onClick={clearFilters}>Clear filters</button>
            ) : (
              <button className="btn btn-primary" onClick={() => openTransactionModal()}>Add your first transaction</button>
            )}
          </div>
        ) : (
          <div className={`table-responsive ${status === 'loading' ? 'sw-loading' : ''}`}>
            <table className="table align-middle sw-table mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th className="text-end">Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} onEdit={openTransactionModal} onDelete={handleDelete} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Pagination page={page} pages={pages} total={total} pageSize={PAGE_SIZE} canPrev={canPrev} canNext={canNext} onPrev={prev} onNext={next} />
    </>
  );
}
