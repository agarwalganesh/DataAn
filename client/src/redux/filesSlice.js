import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../services/api';

// Async thunks
export const uploadFile = createAsyncThunk(
  'files/uploadFile',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await API.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const fetchUploadHistory = createAsyncThunk(
  'files/fetchHistory',
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get('/files/my-uploads');
      return response.data.uploads;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const fetchUploadDetail = createAsyncThunk(
  'files/fetchDetail',
  async (id, { rejectWithValue }) => {
    try {
      const response = await API.get(`/files/${id}`);
      return response.data.upload;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const deleteUpload = createAsyncThunk(
  'files/deleteUpload',
  async (id, { rejectWithValue }) => {
    try {
      await API.delete(`/files/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

const initialState = {
  uploads: [],
  currentUpload: null,
  loading: false,
  uploading: false,
  error: null,
};

const filesSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    clearCurrentUpload: (state) => {
      state.currentUpload = null;
    },
    clearFileErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Upload file
      .addCase(uploadFile.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.uploading = false;
        state.uploads.unshift(action.payload.upload);
        state.currentUpload = action.payload.upload;
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload;
      })
      // Fetch uploads history
      .addCase(fetchUploadHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUploadHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.uploads = action.payload;
      })
      .addCase(fetchUploadHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch upload detail
      .addCase(fetchUploadDetail.pending, (state) => {
        state.loading = true;
        state.currentUpload = null; // Clear previous file state
      })
      .addCase(fetchUploadDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUpload = action.payload;
      })
      .addCase(fetchUploadDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete upload
      .addCase(deleteUpload.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteUpload.fulfilled, (state, action) => {
        state.loading = false;
        state.uploads = state.uploads.filter((up) => up._id !== action.payload);
        if (state.currentUpload && state.currentUpload._id === action.payload) {
          state.currentUpload = null;
        }
      })
      .addCase(deleteUpload.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentUpload, clearFileErrors } = filesSlice.actions;
export default filesSlice.reducer;
