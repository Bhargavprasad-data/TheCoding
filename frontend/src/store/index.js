import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import problemReducer from '../slices/problemSlice';
import submissionReducer from './slices/submissionSlice';
import contestReducer from './slices/contestSlice';
import certificateReducer from './slices/certificateSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    problems: problemReducer,
    submissions: submissionReducer,
    contests: contestReducer,
    certificates: certificateReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});
