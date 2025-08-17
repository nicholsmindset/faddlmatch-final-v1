import { createSlice } from '@reduxjs/toolkit';
import { PrivacyState } from '../../types';

const initialState: PrivacyState = {
  photoBlurEnabled: true,
  locationPrecision: 'city',
  onlineStatusVisible: false,
  profileDiscoverable: true,
  waliNotifications: false,
  lastSeenVisible: false,
};

const privacySlice = createSlice({
  name: 'privacy',
  initialState,
  reducers: {},
});

export default privacySlice.reducer;