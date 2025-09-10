import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getProblems, getProblemBySlug, createProblem, updateProblem, deleteProblem } from '../services/problemService';

const initialState = {
  problems: [],
  currentProblem: null,
  loading: false,
  error: null,
  filters: {
    difficulty: '',
    category: '',
    search: '',
    page: 1,
    limit: 20
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalProblems: 0
  }
};

// Fetch all problems
export const fetchProblems = createAsyncThunk(
  'problems/fetchProblems',
  async (filters = {}, thunkAPI) => {
    try {
      const problems = await getProblems(filters);
      return problems;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch single problem
export const fetchProblemBySlug = createAsyncThunk(
  'problems/fetchProblemBySlug',
  async (slug, thunkAPI) => {
    try {
      const problem = await getProblemBySlug(slug);
      return problem;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Create new problem
export const createNewProblem = createAsyncThunk(
  'problems/createProblem',
  async (problemData, thunkAPI) => {
    try {
      const created = await createProblem(problemData);
      return created;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update problem
export const updateExistingProblem = createAsyncThunk(
  'problems/updateProblem',
  async ({ id, problemData }, thunkAPI) => {
    try {
      const updated = await updateProblem(id, problemData);
      return updated;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Delete problem
export const deleteExistingProblem = createAsyncThunk(
  'problems/deleteProblem',
  async (id, thunkAPI) => {
    try {
      await deleteProblem(id);
      return id;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const problemSlice = createSlice({
  name: 'problems',
  initialState,
  reducers: {
    reset: (state) => {
      state.loading = false;
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload, page: 1 };
    },
    clearFilters: (state) => {
      state.filters = {
        difficulty: '',
        category: '',
        search: '',
        page: 1,
        limit: 20
      };
    },
    setPage: (state, action) => {
      state.filters.page = action.payload;
    },
    addLocalProblem: (state, action) => {
      state.problems.unshift(action.payload);
      state.pagination.totalProblems += 1;
    },
    updateLocalProblem: (state, action) => {
      const index = state.problems.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.problems[index] = { ...state.problems[index], ...action.payload };
      }
    },
    removeLocalProblem: (state, action) => {
      state.problems = state.problems.filter(p => p.id !== action.payload);
      state.pagination.totalProblems = Math.max(0, state.pagination.totalProblems - 1);
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch problems
      .addCase(fetchProblems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProblems.fulfilled, (state, action) => {
        state.loading = false;
        state.problems = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchProblems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch single problem
      .addCase(fetchProblemBySlug.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProblemBySlug.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProblem = action.payload;
      })
      .addCase(fetchProblemBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create problem
      .addCase(createNewProblem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewProblem.fulfilled, (state, action) => {
        state.loading = false;
        // Add the new problem to the list
        state.problems.unshift(action.payload);
        state.pagination.totalProblems += 1;
      })
      .addCase(createNewProblem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update problem
      .addCase(updateExistingProblem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExistingProblem.fulfilled, (state, action) => {
        state.loading = false;
        // Update the problem in the list
        const index = state.problems.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.problems[index] = action.payload;
        }
        // Update current problem if it's the one being edited
        if (state.currentProblem && state.currentProblem.id === action.payload.id) {
          state.currentProblem = action.payload;
        }
      })
      .addCase(updateExistingProblem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Delete problem
      .addCase(deleteExistingProblem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExistingProblem.fulfilled, (state, action) => {
        state.loading = false;
        // Remove the problem from the list
        state.problems = state.problems.filter(p => p.id !== action.payload);
        state.pagination.totalProblems = Math.max(0, state.pagination.totalProblems - 1);
        // Clear current problem if it's the one being deleted
        if (state.currentProblem && state.currentProblem.id === action.payload) {
          state.currentProblem = null;
        }
      })
      .addCase(deleteExistingProblem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { 
  reset, 
  setFilters, 
  clearFilters, 
  setPage, 
  addLocalProblem, 
  updateLocalProblem, 
  removeLocalProblem 
} = problemSlice.actions;

export default problemSlice.reducer;
