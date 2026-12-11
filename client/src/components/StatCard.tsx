import { memo } from 'react';

interface Props {
  label: string;
  value: string;
  tone?: 'income' | 'expense' | 'neutral';
  hint?: string;
}

function StatCard({ label, value, tone = 'neutral', hint }: Props) {
  return (
    <div className={`sw-stat sw-stat-${tone}`}>
      <div className="sw-stat-label">{label}</div>
      <div className="sw-stat-value">{value}</div>
      {hint && <div className="sw-stat-hint">{hint}</div>}
    </div>
  );
}

export default memo(StatCard);
