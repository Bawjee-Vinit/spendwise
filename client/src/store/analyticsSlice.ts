import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, errorMessage } from '../api/client';
import { CategoryTotal, DailyPoint, MonthlyPoint, Status, Summary } from '../types';

interface AnalyticsState {
  summary: Summary | null;
  categories: CategoryTotal[];
  monthly: MonthlyPoint[];
  daily: DailyPoint[];
  status: Status;
  error: string | null;
}

const initialState: AnalyticsState = {
  summary: null,
  categories: [],
  monthly: [],
  daily: [],
  status: 'idle',
  error: null,
};

/** Loads every dashboard aggregate for a month ("YYYY-MM") in parallel. */
export const fetchAnalytics = createAsyncThunk<
  Omit<AnalyticsState, 'status' | 'error'>,
  string,
  { rejectValue: string }
>('analytics/fetch', async (month, { rejectWithValue }) => {
  try {
    const year = Number(month.split('-')[0]);
    const [summary, categories, monthly, daily] = await Promise.all([
      api.get<Summary>('/analytics/summary', { params: { month } }),
      api.get<CategoryTotal[]>('/analytics/by-category', { params: { month, type: 'expense' } }),
      api.get<MonthlyPoint[]>('/analytics/monthly', { params: { year } }),
      api.get<DailyPoint[]>('/analytics/daily', { params: { month } }),
    ]);
    return {
      summary: summary.data,
      categories: categories.data,
      monthly: monthly.data,
      daily: daily.data,
    };
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

const slice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        Object.assign(state, action.payload, { status: 'succeeded' as Status });
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load analytics';
      });
  },
});

export default slice.reducer;
