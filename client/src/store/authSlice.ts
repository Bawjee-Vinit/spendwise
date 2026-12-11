import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, errorMessage, TOKEN_KEY } from '../api/client';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

interface AuthResponse {
  token: string;
  user: User;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem(TOKEN_KEY),
  status: 'idle',
  error: null,
};

export const login = createAsyncThunk<AuthResponse, { email: string; password: string }, { rejectValue: string }>(
  'auth/login',
  async (body, { rejectWithValue }) => {
    try {
      return (await api.post<AuthResponse>('/auth/login', body)).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e));
    }
  }
);

export const register = createAsyncThunk<
  AuthResponse,
  { name: string; email: string; password: string },
  { rejectValue: string }
>('auth/register', async (body, { rejectWithValue }) => {
  try {
    return (await api.post<AuthResponse>('/auth/register', body)).data;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

export const fetchMe = createAsyncThunk<User, void, { rejectValue: string }>('auth/me', async (_, { rejectWithValue }) => {
  try {
    return (await api.get<{ user: User }>('/auth/me')).data.user;
  } catch (e) {
    return rejectWithValue(errorMessage(e));
  }
});

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      localStorage.removeItem(TOKEN_KEY);
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state: AuthState) => {
      state.status = 'loading';
      state.error = null;
    };
    const success = (state: AuthState, action: { payload: AuthResponse }) => {
      localStorage.setItem(TOKEN_KEY, action.payload.token);
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.status = 'idle';
    };
    const failure = (state: AuthState, action: { payload?: string }) => {
      state.status = 'failed';
      state.error = action.payload ?? 'Something went wrong';
    };

    builder
      .addCase(login.pending, pending)
      .addCase(login.fulfilled, success)
      .addCase(login.rejected, failure)
      .addCase(register.pending, pending)
      .addCase(register.fulfilled, success)
      .addCase(register.rejected, failure)
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state) => {
        // Token is invalid or expired: drop it so the user is sent to the login page.
        localStorage.removeItem(TOKEN_KEY);
        state.token = null;
        state.user = null;
      });
  },
});

export const { logout, clearAuthError } = slice.actions;
export default slice.reducer;
