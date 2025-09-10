import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import submissionService from '../services/submissionService';

const initialState = {
  submissions: [],
  recentSubmissions: [],
  submitting: false,
  running: false,
  loading: false,
  error: null
};

// Submit code
export const submitCode = createAsyncThunk(
  'submissions/submit',
  async (submissionData, thunkAPI) => {
    try {
      return await submissionService.submitCode(submissionData);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Run code
export const runCode = createAsyncThunk(
  'submissions/run',
  async (runData, thunkAPI) => {
    try {
      return await submissionService.runCode(runData);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get recent submissions
export const fetchRecentSubmissions = createAsyncThunk(
  'submissions/fetchRecent',
  async (_, thunkAPI) => {
    try {
      return await submissionService.getRecentSubmissions();
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get user submissions
export const fetchUserSubmissions = createAsyncThunk(
  'submissions/fetchUser',
  async (params, thunkAPI) => {
    try {
      return await submissionService.getUserSubmissions(params);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const submissionSlice = createSlice({
  name: 'submissions',
  initialState,
  reducers: {
    reset: (state) => {
      state.loading = false;
      state.error = null;
    },
    clearSubmitting: (state) => {
      state.submitting = false;
      state.running = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitCode.pending, (state) => {
        state.submitting = true;
      })
      .addCase(submitCode.fulfilled, (state, action) => {
        state.submitting = false;
        state.submissions.unshift(action.payload);
      })
      .addCase(submitCode.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      .addCase(runCode.pending, (state) => {
        state.running = true;
      })
      .addCase(runCode.fulfilled, (state, action) => {
        state.running = false;
      })
      .addCase(runCode.rejected, (state, action) => {
        state.running = false;
        state.error = action.payload;
      })
      .addCase(fetchRecentSubmissions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRecentSubmissions.fulfilled, (state, action) => {
        state.loading = false;
        state.recentSubmissions = action.payload;
      })
      .addCase(fetchRecentSubmissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUserSubmissions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserSubmissions.fulfilled, (state, action) => {
        state.loading = false;
        state.submissions = action.payload.submissions;
      })
      .addCase(fetchUserSubmissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { reset, clearSubmitting } = submissionSlice.actions;
export default submissionSlice.reducer;
