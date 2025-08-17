import { createSlice } from '@reduxjs/toolkit';
import { ProfileState } from '../../types';

const initialState: ProfileState = {
  profile: null,
  psychoanalysis: null,
  isLoading: false,
  error: null,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    // Placeholder reducers
  },
});

export default profileSlice.reducer;