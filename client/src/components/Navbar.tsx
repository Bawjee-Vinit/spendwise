import { memo, useState } from 'react';
import { NavLink } from 'react-router-dom';

interface Props {
  userName: string;
  onAdd: () => void;
  onLogout: () => void;
}

function Navbar({ userName, onAdd, onLogout }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sw-nav">
      <div className="container sw-nav-inner">
        <NavLink to="/" className="sw-brand" onClick={close}>
          <span className="sw-brand-mark">₹</span>
          SpendWise
        </NavLink>

        <button
          className="sw-nav-toggle d-md-none"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`sw-nav-links ${open ? 'is-open' : ''}`}>
          <NavLink end to="/" onClick={close}>
            Dashboard
          </NavLink>
          <NavLink to="/transactions" onClick={close}>
            Transactions
          </NavLink>
          <NavLink to="/budgets" onClick={close}>
            Budgets
          </NavLink>

          <div className="sw-nav-actions">
            <button className="btn btn-primary btn-sm" onClick={() => { close(); onAdd(); }}>
              Add transaction
            </button>
            <span className="sw-user" title={userName}>
              {userName}
            </span>
            <button className="btn btn-outline-secondary btn-sm" onClick={onLogout}>
              Log out
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default memo(Navbar);
