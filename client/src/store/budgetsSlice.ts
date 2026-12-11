import { createAsyncThunk, createEntityAdapter, createSlice, EntityState } from '@reduxjs/toolkit';
import { api, errorMessage } from '../api/client';
import { Budget, Status } from '../types';

const adapter = createEntityAdapter<Budget>();

interface BudgetState extends EntityState<Budget, string> {
  status: Status;
  error: string | null;
}

const initialState: BudgetState = adapter.getInitialState({
  status: 'idle' as Status,
  error: null as string | null,
});

type Rejected = { rejectValue: string };

export const fetchBudgets = createAsyncThunk<Budget[], string, Rejected>(
  'budgets/fetch',
  async (month, { rejectWithValue }) => {
    try {
      const res = await api.get<{ items: Budget[] }>('/budgets', { params: { month } });
      return res.data.items;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

export const saveBudget = createAsyncThunk<void, { category: string; limit: number }, Rejected>(
  'budgets/save',
  async (body, { rejectWithValue }) => {
    try {
      await api.post('/budgets', body);
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

export const removeBudget = createAsyncThunk<string, string, Rejected>(
  'budgets/remove',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/budgets/${id}`);
      return id;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

const slice = createSlice({
  name: 'budgets',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        adapter.setAll(state, action.payload);
        state.status = 'succeeded';
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load budgets';
      })
      .addCase(removeBudget.fulfilled, (state, action) => {
        adapter.removeOne(state, action.payload);
      });
  },
});

export const { selectAll: selectAllBudgets } = adapter.getSelectors(
  (state: { budgets: BudgetState }) => state.budgets
);

export default slice.reducer;
