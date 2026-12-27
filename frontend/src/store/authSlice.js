import { createSlice } from '@reduxjs/toolkit';

const initialState = { token: null, member: null };
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession: (state, action) => action.payload,
    updateSessionMember: (state, action) => { state.member = action.payload; },
    clearSession: () => initialState,
  },
});

export const { setSession, updateSessionMember, clearSession } = authSlice.actions;
export default authSlice.reducer;
