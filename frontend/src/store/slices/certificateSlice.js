import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import certificateService from '../../services/certificateService';

const initialState = {
  certificates: [],
  currentCertificate: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
};

// Get user certificates
export const getUserCertificates = createAsyncThunk(
  'certificates/getUserCertificates',
  async (_, thunkAPI) => {
    try {
      return await certificateService.getUserCertificates();
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Get certificate
export const getCertificate = createAsyncThunk(
  'certificates/getOne',
  async (id, thunkAPI) => {
    try {
      return await certificateService.getCertificate(id);
    } catch (error) {
      const message = error.response?.data?.error || error.message || error.toString();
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
      const message = error.response?.data?.error || error.message || error.toString();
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
      const message = error.response?.data?.error || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const certificateSlice = createSlice({
  name: 'certificates',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    clearCurrentCertificate: (state) => {
      state.currentCertificate = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get User Certificates
      .addCase(getUserCertificates.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUserCertificates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.certificates = action.payload.data;
      })
      .addCase(getUserCertificates.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Get Certificate
      .addCase(getCertificate.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCertificate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentCertificate = action.payload.data;
      })
      .addCase(getCertificate.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Verify Certificate
      .addCase(verifyCertificate.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(verifyCertificate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentCertificate = action.payload.data;
      })
      .addCase(verifyCertificate.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      // Download Certificate
      .addCase(downloadCertificate.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(downloadCertificate.fulfilled, (state) => {
        state.isLoading = false;
        state.isSuccess = true;
      })
      .addCase(downloadCertificate.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset, clearCurrentCertificate } = certificateSlice.actions;
export default certificateSlice.reducer;
