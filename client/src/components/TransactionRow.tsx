import { memo } from 'react';
import { Transaction } from '../types';
import { categoryColor } from '../utils/constants';
import { formatDate, formatINR } from '../utils/format';

interface Props {
  tx: Transaction;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

// memo: with 10+ rows on screen, only the row whose data changed re-renders.
function TransactionRow({ tx, onEdit, onDelete }: Props) {
  const isIncome = tx.type === 'income';
  return (
    <tr>
      <td className="text-nowrap text-muted">{formatDate(tx.date)}</td>
      <td>
        <div className="fw-medium">{tx.title}</div>
        {tx.note && <div className="small text-muted sw-note">{tx.note}</div>}
      </td>
      <td>
        <span className="sw-chip">
          <i style={{ background: categoryColor(tx.category) }} />
          {tx.category}
        </span>
      </td>
      <td className={`text-end text-nowrap fw-semibold sw-num ${isIncome ? 'text-income' : 'text-expense'}`}>
        {isIncome ? '+' : '−'}
        {formatINR(tx.amount)}
      </td>
      <td className="text-end text-nowrap">
        <button className="btn btn-sm btn-link" onClick={() => onEdit(tx)} aria-label={`Edit ${tx.title}`}>
          Edit
        </button>
        <button className="btn btn-sm btn-link text-danger" onClick={() => onDelete(tx)} aria-label={`Delete ${tx.title}`}>
          Delete
        </button>
      </td>
    </tr>
  );
}

export default memo(TransactionRow);
