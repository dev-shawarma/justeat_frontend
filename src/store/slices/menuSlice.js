import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { menuApi } from "../../api";

export const fetchMenuItems = createAsyncThunk(
  "menu/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await menuApi.getAll(params);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch menu items",
      );
    }
  },
);

export const fetchMenuItem = createAsyncThunk(
  "menu/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      return await menuApi.getById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch menu item",
      );
    }
  },
);

export const createMenuItem = createAsyncThunk(
  "menu/create",
  async (data, { rejectWithValue }) => {
    try {
      return await menuApi.create(data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to create menu item",
      );
    }
  },
);

export const updateMenuItem = createAsyncThunk(
  "menu/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return await menuApi.update(id, data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to update menu item",
      );
    }
  },
);

export const deleteMenuItem = createAsyncThunk(
  "menu/delete",
  async (id, { rejectWithValue }) => {
    try {
      await menuApi.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to delete menu item",
      );
    }
  },
);

const menuSlice = createSlice({
  name: "menu",
  initialState: {
    items: [],
    currentItem: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchMenuItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch one
      .addCase(fetchMenuItem.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMenuItem.fulfilled, (state, action) => {
        state.loading = false;
        state.currentItem = action.payload;
      })
      .addCase(fetchMenuItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createMenuItem.pending, (state) => {
        state.loading = true;
      })
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(createMenuItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (item) => item.id === action.payload.id,
        );
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Delete
      .addCase(deleteMenuItem.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export const { clearCurrentItem, clearError } = menuSlice.actions;
export default menuSlice.reducer;
