import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import certificateService from '../services/certificateService';

const initialState = {
  certificates: [],
  certificate: null,
  loading: false,
  error: null,
  totalCertificates: 0
};

// Fetch user certificates
export const fetchCertificates = createAsyncThunk(
  'certificates/fetchAll',
  async (params, thunkAPI) => {
    try {
      return await certificateService.getCertificates(params);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch single certificate
export const fetchCertificate = createAsyncThunk(
  'certificates/fetchOne',
  async (id, thunkAPI) => {
    try {
      return await certificateService.getCertificate(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Verify certificate
export const verifyCertificate = createAsyncThunk(
  'certificates/verify',
  async (code, thunkAPI) => {
    try {
      return await certificateService.verifyCertificate(code);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Download certificate
export const downloadCertificate = createAsyncThunk(
  'certificates/download',
  async (id, thunkAPI) => {
    try {
      return await certificateService.downloadCertificate(id);
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const certificateSlice = createSlice({
  name: 'certificates',
  initialState,
  reducers: {
    reset: (state) => {
      state.loading = false;
      state.error = null;
    },
    clearCertificate: (state) => {
      state.certificate = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCertificates.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCertificates.fulfilled, (state, action) => {
        state.loading = false;
        state.certificates = action.payload.certificates;
        state.totalCertificates = action.payload.total;
      })
      .addCase(fetchCertificates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCertificate.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCertificate.fulfilled, (state, action) => {
        state.loading = false;
        state.certificate = action.payload;
      })
      .addCase(fetchCertificate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(verifyCertificate.pending, (state) => {
        state.loading = true;
      })
      .addCase(verifyCertificate.fulfilled, (state, action) => {
        state.loading = false;
        state.certificate = action.payload;
      })
      .addCase(verifyCertificate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(downloadCertificate.fulfilled, (state, action) => {
        // Handle download success (usually triggers file download)
        state.loading = false;
      })
      .addCase(downloadCertificate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { reset, clearCertificate } = certificateSlice.actions;
export default certificateSlice.reducer;
