import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import contestService from '../services/contestService';

const initialState = {
  contests: [],
  contest: null,
  upcomingContests: [],
  loading: false,
  error: null,
  totalContests: 0
};

// Fetch all contests
export const fetchContests = createAsyncThunk(
  'contests/fetchAll',
  async (params, thunkAPI) => {
    try {
      return await contestService.getContests(params);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch single contest
export const fetchContest = createAsyncThunk(
  'contests/fetchOne',
  async (id, thunkAPI) => {
    try {
      return await contestService.getContest(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch upcoming contests
export const fetchUpcomingContests = createAsyncThunk(
  'contests/fetchUpcoming',
  async (_, thunkAPI) => {
    try {
      return await contestService.getUpcomingContests();
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Join contest
export const joinContest = createAsyncThunk(
  'contests/join',
  async (contestId, thunkAPI) => {
    try {
      return await contestService.joinContest(contestId);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const contestSlice = createSlice({
  name: 'contests',
  initialState,
  reducers: {
    reset: (state) => {
      state.loading = false;
      state.error = null;
    },
    clearContest: (state) => {
      state.contest = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchContests.fulfilled, (state, action) => {
        state.loading = false;
        state.contests = action.payload.contests;
        state.totalContests = action.payload.total;
      })
      .addCase(fetchContests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchContest.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchContest.fulfilled, (state, action) => {
        state.loading = false;
        state.contest = action.payload;
      })
      .addCase(fetchContest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUpcomingContests.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUpcomingContests.fulfilled, (state, action) => {
        state.loading = false;
        state.upcomingContests = action.payload;
      })
      .addCase(fetchUpcomingContests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(joinContest.fulfilled, (state, action) => {
        // Update contest with new participant
        if (state.contest && state.contest._id === action.payload.contestId) {
          state.contest.participants = action.payload.participants;
        }
      });
  },
});

export const { reset, clearContest } = contestSlice.actions;
export default contestSlice.reducer;
