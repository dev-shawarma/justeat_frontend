import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { orderApi } from "../../api";

export const placeOrder = createAsyncThunk(
  "orders/place",
  async (_, { rejectWithValue }) => {
    try {
      return await orderApi.placeOrder();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to place order",
      );
    }
  },
);

export const fetchOrderHistory = createAsyncThunk(
  "orders/fetchHistory",
  async (keyword = "", { rejectWithValue }) => {
    try {
      return await orderApi.getHistory(keyword);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch order history",
      );
    }
  },
);

export const fetchOrder = createAsyncThunk(
  "orders/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      return await orderApi.getById(id);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch order",
      );
    }
  },
);

export const fetchRestaurantOrders = createAsyncThunk(
  "orders/fetchRestaurantOrders",
  async (restaurantId, { rejectWithValue }) => {
    try {
      return await orderApi.getRestaurantOrders(restaurantId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch restaurant orders",
      );
    }
  },
);

export const updateOrderStatus = createAsyncThunk(
  "orders/updateStatus",
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      return await orderApi.updateStatus(orderId, status);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to update order status",
      );
    }
  },
);

const orderSlice = createSlice({
  name: "orders",
  initialState: {
    orders: [],
    currentOrder: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Place order
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.orders.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch history
      .addCase(fetchOrderHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrderHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch one
      .addCase(fetchOrder.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch restaurant orders
      .addCase(fetchRestaurantOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRestaurantOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchRestaurantOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex((o) => o.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
      });
  },
});

export const { clearCurrentOrder, clearError } = orderSlice.actions;
export default orderSlice.reducer;
