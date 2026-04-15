import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { preferenceApi } from "../../api";

export const fetchPreferences = createAsyncThunk(
  "preferences/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await preferenceApi.getAll();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch preferences",
      );
    }
  },
);

export const addPreference = createAsyncThunk(
  "preferences/add",
  async (data, { rejectWithValue }) => {
    try {
      return await preferenceApi.add(data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to add preference",
      );
    }
  },
);

export const fetchRecommendations = createAsyncThunk(
  "preferences/fetchRecommendations",
  async (_, { rejectWithValue }) => {
    try {
      return await preferenceApi.getRecommendations();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch recommendations",
      );
    }
  },
);

const preferenceSlice = createSlice({
  name: "preferences",
  initialState: {
    preferences: [],
    recommendations: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch preferences
      .addCase(fetchPreferences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPreferences.fulfilled, (state, action) => {
        state.loading = false;
        state.preferences = action.payload;
      })
      .addCase(fetchPreferences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add preference
      .addCase(addPreference.pending, (state) => {
        state.loading = true;
      })
      .addCase(addPreference.fulfilled, (state, action) => {
        state.loading = false;
        state.preferences.push(action.payload);
      })
      .addCase(addPreference.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch recommendations
      .addCase(fetchRecommendations.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.recommendations = action.payload;
      })
      .addCase(fetchRecommendations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = preferenceSlice.actions;
export default preferenceSlice.reducer;
