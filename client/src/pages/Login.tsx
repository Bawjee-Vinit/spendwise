import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from './AuthShell';
import { clearAuthError, login } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store';

export default function Login() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(login({ email: email.trim(), password }));
  };

  return (
    <AuthShell title="Log in" subtitle="Welcome back. Pick up where you left off.">
      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Email</label>
          <input id="email" type="email" className="form-control" autoComplete="email" required autoFocus
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="password">Password</label>
          <input id="password" type="password" className="form-control" autoComplete="current-password" required
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary w-100" disabled={status === 'loading'}>
          {status === 'loading' ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 mb-1 text-center">
        New here? <Link to="/register">Create an account</Link>
      </p>
      <p className="text-center small text-muted mb-0">
        Demo account (after <code>npm run seed</code>): demo@spendwise.app / Demo@1234
      </p>
    </AuthShell>
  );
}
