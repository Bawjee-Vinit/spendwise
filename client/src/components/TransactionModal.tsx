import { FormEvent, useEffect, useState } from 'react';
import { createTransaction, updateTransaction } from '../store/transactionsSlice';
import { useAppDispatch } from '../store';
import { Transaction, TxType } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/constants';
import { toDateInput, todayInput } from '../utils/format';

interface Props {
  open: boolean;
  initial: Transaction | null;
  onClose: () => void;
}

interface FormState {
  type: TxType;
  title: string;
  amount: string;
  category: string;
  date: string;
  note: string;
}

const blank = (): FormState => ({
  type: 'expense',
  title: '',
  amount: '',
  category: EXPENSE_CATEGORIES[0],
  date: todayInput(),
  note: '',
});

export default function TransactionModal({ open, initial, onClose }: Props) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<FormState>(blank);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const editing = Boolean(initial);

  // Reset the form each time the modal opens.
  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(
      initial
        ? {
            type: initial.type,
            title: initial.title,
            amount: String(initial.amount),
            category: initial.category,
            date: toDateInput(initial.date),
            note: initial.note ?? '',
          }
        : blank()
    );
  }, [open, initial]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const categories = form.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const setType = (type: TxType) => {
    const list = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    setForm((f) => ({ ...f, type, category: list.includes(f.category) ? f.category : list[0] }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim()) return setError('Enter a title for this transaction');
    if (!amount || amount <= 0) return setError('Enter an amount greater than 0');
    if (!form.date) return setError('Pick a date');

    const body = {
      type: form.type,
      title: form.title.trim(),
      amount,
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    };

    setSaving(true);
    setError(null);
    try {
      if (initial) await dispatch(updateTransaction({ id: initial.id, body })).unwrap();
      else await dispatch(createTransaction(body)).unwrap();
      onClose();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Could not save the transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="tx-modal-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content sw-modal" onSubmit={submit} noValidate>
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="tx-modal-title">
                {editing ? 'Edit transaction' : 'Add transaction'}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>

            <div className="modal-body">
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}

              <div className="sw-segment mb-3" role="group" aria-label="Transaction type">
                <button type="button" className={form.type === 'expense' ? 'active expense' : ''} onClick={() => setType('expense')}>
                  Expense
                </button>
                <button type="button" className={form.type === 'income' ? 'active income' : ''} onClick={() => setType('income')}>
                  Income
                </button>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="tx-title">Title</label>
                <input id="tx-title" className="form-control" value={form.title} maxLength={100} autoFocus
                  placeholder={form.type === 'expense' ? 'e.g. Grocery run' : 'e.g. Monthly salary'}
                  onChange={(e) => set('title', e.target.value)} />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label" htmlFor="tx-amount">Amount (₹)</label>
                  <input id="tx-amount" className="form-control" type="number" min="0" step="0.01" inputMode="decimal"
                    value={form.amount} onChange={(e) => set('amount', e.target.value)} />
                </div>
                <div className="col-6">
                  <label className="form-label" htmlFor="tx-date">Date</label>
                  <input id="tx-date" className="form-control" type="date" value={form.date}
                    onChange={(e) => set('date', e.target.value)} />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="tx-category">Category</label>
                <select id="tx-category" className="form-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" htmlFor="tx-note">Note <span className="text-muted fw-normal">(optional)</span></label>
                <textarea id="tx-note" className="form-control" rows={2} maxLength={300} value={form.note}
                  onChange={(e) => set('note', e.target.value)} />
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Add transaction'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
