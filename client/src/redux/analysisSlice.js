import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../services/api';

// Async thunks
export const saveAnalysis = createAsyncThunk(
  'analysis/save',
  async (analysisData, { rejectWithValue }) => {
    try {
      const response = await API.post('/analysis/save', analysisData);
      return response.data.analysis;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const fetchAnalysisHistory = createAsyncThunk(
  'analysis/fetchHistory',
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get('/analysis/history');
      return response.data.analyses;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const fetchAnalysisDetail = createAsyncThunk(
  'analysis/fetchDetail',
  async (id, { rejectWithValue }) => {
    try {
      const response = await API.get(`/analysis/${id}`);
      return response.data.analysis;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const generateAIInsights = createAsyncThunk(
  'analysis/generateAIInsights',
  async ({ uploadId, xAxis, yAxis }, { rejectWithValue }) => {
    try {
      const response = await API.post('/ai/insights', {
        uploadId,
        xAxis,
        yAxis,
      });
      return response.data.insights;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

export const deleteAnalysis = createAsyncThunk(
  'analysis/delete',
  async (id, { rejectWithValue }) => {
    try {
      await API.delete(`/analysis/${id}`);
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
  analyses: [],
  xAxis: '',
  yAxis: '',
  chartType: 'bar',
  insights: '',
  loading: false,
  aiLoading: false,
  error: null,
};

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    setMapping: (state, action) => {
      const { xAxis, yAxis, chartType } = action.payload;
      if (xAxis !== undefined) state.xAxis = xAxis;
      if (yAxis !== undefined) state.yAxis = yAxis;
      if (chartType !== undefined) state.chartType = chartType;
    },
    resetMapping: (state) => {
      state.xAxis = '';
      state.yAxis = '';
      state.chartType = 'bar';
      state.insights = '';
    },
    clearAnalysisErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Save Analysis
      .addCase(saveAnalysis.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.analyses.unshift(action.payload);
      })
      .addCase(saveAnalysis.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Analysis History
      .addCase(fetchAnalysisHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnalysisHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.analyses = action.payload;
      })
      .addCase(fetchAnalysisHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Analysis Detail
      .addCase(fetchAnalysisDetail.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnalysisDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.xAxis = action.payload.xAxis;
        state.yAxis = action.payload.yAxis;
        state.chartType = action.payload.chartType;
        state.insights = action.payload.insights;
      })
      .addCase(fetchAnalysisDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Generate AI Insights
      .addCase(generateAIInsights.pending, (state) => {
        state.aiLoading = true;
        state.insights = '';
        state.error = null;
      })
      .addCase(generateAIInsights.fulfilled, (state, action) => {
        state.aiLoading = false;
        state.insights = action.payload;
      })
      .addCase(generateAIInsights.rejected, (state, action) => {
        state.aiLoading = false;
        state.error = action.payload;
      })
      // Delete Analysis
      .addCase(deleteAnalysis.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.analyses = state.analyses.filter((report) => report._id !== action.payload);
      })
      .addCase(deleteAnalysis.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setMapping, resetMapping, clearAnalysisErrors } = analysisSlice.actions;
export default analysisSlice.reducer;
