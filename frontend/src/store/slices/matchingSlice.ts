import { createSlice } from '@reduxjs/toolkit';
import { MatchingState } from '../../types';

const initialState: MatchingState = {
  matches: [],
  currentMatch: null,
  compatibility: null,
  interests: [],
  isLoading: false,
  error: null,
};

const matchingSlice = createSlice({
  name: 'matching',
  initialState,
  reducers: {},
});

export default matchingSlice.reducer;