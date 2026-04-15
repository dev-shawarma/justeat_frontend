import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import restaurantReducer from "./slices/restaurantSlice";
import menuReducer from "./slices/menuSlice";
import cartReducer from "./slices/cartSlice";
import orderReducer from "./slices/orderSlice";
import preferenceReducer from "./slices/preferenceSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    restaurants: restaurantReducer,
    menu: menuReducer,
    cart: cartReducer,
    orders: orderReducer,
    preferences: preferenceReducer,
  },
});

export default store;
