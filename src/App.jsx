import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { ThemeProvider, NotificationProvider } from "./context";
import { Layout } from "./components/layout";
import { ProtectedRoute } from "./components/auth";
import {
  Home,
  Login,
  ResetPassword,
  Restaurants,
  RestaurantDetail,
  Menu,
  Cart,
  Orders,
  Preferences,
  Profile,
  Dashboard,
} from "./pages";

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout />}>
                {/* Public Routes */}
                <Route index element={<Home />} />
                <Route path="login" element={<Login />} />
                <Route path="reset-password" element={<ResetPassword />} />

                {/* Protected Routes */}
                <Route
                  path="restaurants"
                  element={
                    <ProtectedRoute>
                      <Restaurants />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="restaurants/:id"
                  element={
                    <ProtectedRoute>
                      <RestaurantDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="menu"
                  element={
                    <ProtectedRoute>
                      <Menu />
                    </ProtectedRoute>
                  }
                />

                {/* Customer Only Routes */}
                <Route
                  path="cart"
                  element={
                    <ProtectedRoute allowedRoles={["customer"]}>
                      <Cart />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="orders"
                  element={
                    <ProtectedRoute allowedRoles={["customer"]}>
                      <Orders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="preferences"
                  element={
                    <ProtectedRoute allowedRoles={["customer"]}>
                      <Preferences />
                    </ProtectedRoute>
                  }
                />

                {/* Owner Only Routes */}
                <Route
                  path="dashboard"
                  element={
                    <ProtectedRoute allowedRoles={["owner"]}>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Profile - Any authenticated user */}
                <Route
                  path="profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
