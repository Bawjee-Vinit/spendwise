import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from './AuthShell';
import { clearAuthError, register } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store';

export default function Register() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((s) => s.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setLocalError('Password must be at least 6 characters');
    setLocalError(null);
    dispatch(register({ name: name.trim(), email: email.trim(), password }));
  };

  const shown = localError ?? error;

  return (
    <AuthShell title="Create your account" subtitle="It takes a minute. No card needed.">
      {shown && (
        <div className="alert alert-danger py-2" role="alert">
          {shown}
        </div>
      )}
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="name">Name</label>
          <input id="name" className="form-control" autoComplete="name" required autoFocus value={name}
            onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Email</label>
          <input id="email" type="email" className="form-control" autoComplete="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="password">Password</label>
          <input id="password" type="password" className="form-control" autoComplete="new-password" required value={password}
            onChange={(e) => setPassword(e.target.value)} />
          <div className="form-text">At least 6 characters.</div>
        </div>
        <button className="btn btn-primary w-100" disabled={status === 'loading'}>
          {status === 'loading' ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 mb-0 text-center">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}
