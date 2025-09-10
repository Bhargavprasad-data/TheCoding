import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import contestService from '../../services/contestService';

const initialState = {
  contests: [],
  currentContest: null,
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

// Get all contests
export const getContests = createAsyncThunk(
  'contests/getAll',
  async (params, thunkAPI) => {
    try {
      return await contestService.getContests(params);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get single contest
export const getContest = createAsyncThunk(
  'contests/getOne',
  async (id, thunkAPI) => {
    try {
      return await contestService.getContest(id);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Register for contest
export const registerForContest = createAsyncThunk(
  'contests/register',
  async (contestId, thunkAPI) => {
    try {
      return await contestService.registerForContest(contestId);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get contest leaderboard
export const getContestLeaderboard = createAsyncThunk(
  'contests/getLeaderboard',
  async (contestId, thunkAPI) => {
    try {
      return await contestService.getContestLeaderboard(contestId);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get upcoming contests
export const getUpcomingContests = createAsyncThunk(
  'contests/getUpcoming',
  async (_, thunkAPI) => {
    try {
      return await contestService.getUpcomingContests();
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get ongoing contests
export const getOngoingContests = createAsyncThunk(
  'contests/getOngoing',
  async (_, thunkAPI) => {
    try {
      return await contestService.getOngoingContests();
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const contestSlice = createSlice({
  name: 'contests',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    clearCurrentContest: (state) => {
      state.currentContest = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get All Contests
      .addCase(getContests.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getContests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.contests = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(getContests.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Single Contest
      .addCase(getContest.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getContest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentContest = action.payload.data;
      })
      .addCase(getContest.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Register for Contest
      .addCase(registerForContest.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(registerForContest.fulfilled, (state) => {
        state.isLoading = false;
        state.isSuccess = true;
      })
      .addCase(registerForContest.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Contest Leaderboard
      .addCase(getContestLeaderboard.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getContestLeaderboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        if (state.currentContest) {
          state.currentContest.leaderboard = action.payload.data;
        }
      })
      .addCase(getContestLeaderboard.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Upcoming Contests
      .addCase(getUpcomingContests.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUpcomingContests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.contests = action.payload.data;
      })
      .addCase(getUpcomingContests.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Ongoing Contests
      .addCase(getOngoingContests.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getOngoingContests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.contests = action.payload.data;
      })
      .addCase(getOngoingContests.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset, clearCurrentContest } = contestSlice.actions;
export default contestSlice.reducer;
