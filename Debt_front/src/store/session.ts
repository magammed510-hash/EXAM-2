import { configureStore, createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/api';
import { logout } from '../api/requests';

export const signOut = createAsyncThunk('session/signOut', async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  try {
    if (refreshToken) await api.post('/auth/logout', { refreshToken }, { timeout: 5000 });
  } finally {
    logout();
  }
});

const session = createSlice({
  name: 'session',
  initialState: { pending: false, failed: false },
  reducers: {
    resetSession(state) {
      state.failed = false;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(signOut.pending, (state) => {
        state.pending = true;
        state.failed = false;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.pending = false;
      })
      .addCase(signOut.rejected, (state) => {
        state.pending = false;
        state.failed = true;
      });
  },
});
export const { resetSession } = session.actions;
export const store = configureStore({
  reducer: { session: session.reducer },
  devTools: import.meta.env.DEV,
});
type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const selectSession = createSelector([(state: RootState) => state.session], (session) => ({
  signingOut: session.pending,
  logoutFailed: session.failed,
}));
