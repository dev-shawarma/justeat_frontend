import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { cartApi } from "../../api";

export const fetchCart = createAsyncThunk(
  "cart/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await cartApi.getCart();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to fetch cart",
      );
    }
  },
);

export const addToCart = createAsyncThunk(
  "cart/addItem",
  async ({ menuItemId, quantity = 1 }, { rejectWithValue }) => {
    try {
      return await cartApi.addItem(menuItemId, quantity);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to add item to cart",
      );
    }
  },
);

export const removeFromCart = createAsyncThunk(
  "cart/removeItem",
  async (menuItemId, { rejectWithValue }) => {
    try {
      return await cartApi.removeItem(menuItemId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to remove item from cart",
      );
    }
  },
);

export const updateCartItem = createAsyncThunk(
  "cart/updateItem",
  async ({ menuItemId, quantity }, { rejectWithValue }) => {
    try {
      return await cartApi.updateItemQuantity(menuItemId, quantity);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to update item quantity",
      );
    }
  },
);

export const clearCart = createAsyncThunk(
  "cart/clear",
  async (_, { rejectWithValue }) => {
    try {
      await cartApi.clearCart();
      return true;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to clear cart",
      );
    }
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetCart: (state) => {
      state.cart = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add item
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update item quantity
      .addCase(updateCartItem.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Remove item
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.loading = false;
        // If cart is now empty, reset to null (same as clearCart) so the
        // empty-cart screen shows immediately and restaurant_id lock is cleared
        const payload = action.payload;
        state.cart =
          payload && payload.items && payload.items.length > 0 ? payload : null;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Clear cart
      .addCase(clearCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.loading = false;
        state.cart = null;
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, resetCart } = cartSlice.actions;
export default cartSlice.reducer;
