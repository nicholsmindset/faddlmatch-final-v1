import { createSlice } from '@reduxjs/toolkit';
import { MessagingState } from '../../types';

const initialState: MessagingState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,
  error: null,
};

const messagingSlice = createSlice({
  name: 'messaging',
  initialState,
  reducers: {},
});

export default messagingSlice.reducer;