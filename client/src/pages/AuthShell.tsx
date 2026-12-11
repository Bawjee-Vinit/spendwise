import { ReactNode } from 'react';

const SAMPLE = [
  { title: 'Monthly salary', amount: '+₹52,000', income: true },
  { title: 'House rent', amount: '−₹12,000', income: false },
  { title: 'Grocery - DMart', amount: '−₹1,240', income: false },
  { title: 'Freelance project', amount: '+₹8,500', income: true },
];

/** Shared layout for the login and register pages. */
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="sw-auth">
      <aside className="sw-auth-side">
        <div className="sw-brand sw-brand-light">
          <span className="sw-brand-mark">₹</span>
          SpendWise
        </div>
        <div>
          <h1 className="sw-auth-headline">Know where your money went.</h1>
          <p className="sw-auth-copy">Log income and expenses, set monthly budgets, and see your spending by category.</p>
          <ul className="sw-ledger" aria-hidden="true">
            {SAMPLE.map((r) => (
              <li key={r.title}>
                <span>{r.title}</span>
                <span className={r.income ? 'in' : 'out'}>{r.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="sw-auth-form">
        <div className="sw-auth-card">
          <h2 className="h3 mb-1">{title}</h2>
          <p className="text-muted mb-4">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
