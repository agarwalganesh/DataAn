import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import filesReducer from './filesSlice';
import analysisReducer from './analysisSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    files: filesReducer,
    analysis: analysisReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Turn off serialization warning for heavy parsed data arrays
    }),
});
