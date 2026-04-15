import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { restaurantApi } from "../../api";

export const fetchRestaurants = createAsyncThunk(
  "restaurants/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await restaurantApi.getAll(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch restaurants",
      );
    }
  },
);

export const fetchRestaurant = createAsyncThunk(
  "restaurants/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      return await restaurantApi.getById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch restaurant",
      );
    }
  },
);

export const createRestaurant = createAsyncThunk(
  "restaurants/create",
  async (data, { rejectWithValue }) => {
    try {
      return await restaurantApi.create(data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to create restaurant",
      );
    }
  },
);

export const updateRestaurant = createAsyncThunk(
  "restaurants/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await restaurantApi.update(id, data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to update restaurant",
      );
    }
  },
);

export const deleteRestaurant = createAsyncThunk(
  "restaurants/delete",
  async (id, { rejectWithValue }) => {
    try {
      await restaurantApi.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to delete restaurant",
      );
    }
  },
);

const restaurantSlice = createSlice({
  name: "restaurants",
  initialState: {
    items: [],
    currentRestaurant: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentRestaurant: (state) => {
      state.currentRestaurant = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchRestaurants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch one
      .addCase(fetchRestaurant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRestaurant = action.payload;
      })
      .addCase(fetchRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createRestaurant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(createRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentRestaurant?.id === action.payload.id) {
          state.currentRestaurant = action.payload;
        }
      })
      // Delete
      .addCase(deleteRestaurant.fulfilled, (state, action) => {
        state.items = state.items.filter((r) => r.id !== action.payload);
      });
  },
});

export const { clearCurrentRestaurant, clearError } = restaurantSlice.actions;
export default restaurantSlice.reducer;
