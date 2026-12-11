import { useCallback, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import TransactionModal from './TransactionModal';
import { logout } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { Transaction } from '../types';

export interface LayoutContext {
  /** Opens the add/edit modal. Pass a transaction to edit it. */
  openTransactionModal: (tx?: Transaction) => void;
}

export default function Layout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const [modal, setModal] = useState<{ open: boolean; tx: Transaction | null }>({ open: false, tx: null });

  const openTransactionModal = useCallback((tx?: Transaction) => setModal({ open: true, tx: tx ?? null }), []);
  const closeModal = useCallback(() => setModal((m) => ({ ...m, open: false })), []);
  const handleLogout = useCallback(() => {
    dispatch(logout());
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);
  const handleAdd = useCallback(() => openTransactionModal(), [openTransactionModal]);

  const context = useMemo<LayoutContext>(() => ({ openTransactionModal }), [openTransactionModal]);

  return (
    <>
      <Navbar userName={user?.name ?? ''} onAdd={handleAdd} onLogout={handleLogout} />
      <main className="container sw-main">
        <Outlet context={context} />
      </main>
      <TransactionModal open={modal.open} initial={modal.tx} onClose={closeModal} />
    </>
  );
}
