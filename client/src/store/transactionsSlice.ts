import { createAsyncThunk, createEntityAdapter, createSlice, EntityState } from '@reduxjs/toolkit';
import { api, errorMessage } from '../api/client';
import { Status, Transaction, TransactionInput, TxFilters, TxPage } from '../types';
import { cleanParams } from '../utils/constants';

// Normalized state: { ids: [...], entities: { [id]: Transaction } }
const adapter = createEntityAdapter<Transaction>();

interface TxState extends EntityState<Transaction, string> {
  status: Status;
  error: string | null;
  page: number;
  pages: number;
  total: number;
  /** Bumped on every create/update/delete so other screens (dashboard, budgets) know to refetch. */
  version: number;
}

const initialState: TxState = adapter.getInitialState({
  status: 'idle' as Status,
  error: null as string | null,
  page: 1,
  pages: 1,
  total: 0,
  version: 0,
});

type Rejected = { rejectValue: string };

export const fetchTransactions = createAsyncThunk<
  TxPage,
  { page: number; limit: number; filters: TxFilters },
  Rejected
>('transactions/fetch', async ({ page, limit, filters }, { rejectWithValue }) => {
  try {
    const params = cleanParams({ page, limit, ...filters });
    return (await api.get<TxPage>('/transactions', { params })).data;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

export const createTransaction = createAsyncThunk<Transaction, TransactionInput, Rejected>(
  'transactions/create',
  async (body, { rejectWithValue }) => {
    try {
      return (await api.post<Transaction>('/transactions', body)).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

export const updateTransaction = createAsyncThunk<Transaction, { id: string; body: TransactionInput }, Rejected>(
  'transactions/update',
  async ({ id, body }, { rejectWithValue }) => {
    try {
      return (await api.put<Transaction>(`/transactions/${id}`, body)).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

export const deleteTransaction = createAsyncThunk<string, string, Rejected>(
  'transactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/transactions/${id}`);
      return id;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

const slice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        adapter.setAll(state, action.payload.items);
        state.status = 'succeeded';
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.total = action.payload.total;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load transactions';
      })
      .addCase(createTransaction.fulfilled, (state) => {
        state.version += 1;
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        adapter.upsertOne(state, action.payload);
        state.version += 1;
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        adapter.removeOne(state, action.payload);
        state.version += 1;
      });
  },
});

export const { selectAll: selectAllTransactions } = adapter.getSelectors(
  (state: { transactions: TxState }) => state.transactions
);

export default slice.reducer;
