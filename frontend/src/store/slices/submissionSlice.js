import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import submissionService from '../../services/submissionService';

const initialState = {
  submissions: [],
  currentSubmission: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};

// Submit code
export const submitCode = createAsyncThunk(
  'submissions/submit',
  async (submissionData, thunkAPI) => {
    try {
      return await submissionService.submitCode(submissionData);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Run code
export const runCode = createAsyncThunk(
  'submissions/run',
  async (codeData, thunkAPI) => {
    try {
      return await submissionService.runCode(codeData);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get user submissions
export const getUserSubmissions = createAsyncThunk(
  'submissions/getUserSubmissions',
  async (params, thunkAPI) => {
    try {
      return await submissionService.getUserSubmissions(params);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get recent submissions
export const getRecentSubmissions = createAsyncThunk(
  'submissions/getRecent',
  async (_, thunkAPI) => {
    try {
      return await submissionService.getRecentSubmissions();
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get submission
export const getSubmission = createAsyncThunk(
  'submissions/getOne',
  async (id, thunkAPI) => {
    try {
      return await submissionService.getSubmission(id);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const submissionSlice = createSlice({
  name: 'submissions',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    clearCurrentSubmission: (state) => {
      state.currentSubmission = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Submit Code
      .addCase(submitCode.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(submitCode.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentSubmission = action.payload.data;
      })
      .addCase(submitCode.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Run Code
      .addCase(runCode.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(runCode.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentSubmission = action.payload.data;
      })
      .addCase(runCode.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get User Submissions
      .addCase(getUserSubmissions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUserSubmissions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.submissions = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getUserSubmissions.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Recent Submissions
      .addCase(getRecentSubmissions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRecentSubmissions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.submissions = action.payload.data;
      })
      .addCase(getRecentSubmissions.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Submission
      .addCase(getSubmission.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getSubmission.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentSubmission = action.payload.data;
      })
      .addCase(getSubmission.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset, clearCurrentSubmission } = submissionSlice.actions;
export default submissionSlice.reducer;
