import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';

// Import slice reducers
import authReducer from './slices/authSlice';
import profileReducer from './slices/profileSlice';
import matchingReducer from './slices/matchingSlice';
import messagingReducer from './slices/messagingSlice';
import privacyReducer from './slices/privacySlice';
import uiReducer from './slices/uiSlice';

// Import API slices
import { authApi } from './api/authApi';
import { profileApi } from './api/profileApi';
import { matchingApi } from './api/matchingApi';
import { messagingApi } from './api/messagingApi';
import { subscriptionApi } from './api/subscriptionApi';

export const store = configureStore({
  reducer: {
    // Slice reducers
    auth: authReducer,
    profile: profileReducer,
    matching: matchingReducer,
    messaging: messagingReducer,
    privacy: privacyReducer,
    ui: uiReducer,
    
    // API slice reducers
    [authApi.reducerPath]: authApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    [matchingApi.reducerPath]: matchingApi.reducer,
    [messagingApi.reducerPath]: messagingApi.reducer,
    [subscriptionApi.reducerPath]: subscriptionApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          // Ignore these action types
          'persist/PERSIST',
          'persist/REHYDRATE',
        ],
      },
    }).concat([
      authApi.middleware,
      profileApi.middleware,
      matchingApi.middleware,
      messagingApi.middleware,
      subscriptionApi.middleware,
    ]),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks for use throughout the app
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;