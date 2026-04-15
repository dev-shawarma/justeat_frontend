import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchRestaurant } from "../../store/slices/restaurantSlice";
import { fetchMenuItems } from "../../store/slices/menuSlice";
import {
  addToCart,
  fetchCart,
  removeFromCart,
  updateCartItem,
} from "../../store/slices/cartSlice";
import { useNotification } from "../../context";
import { Card, Spinner, Button, EmptyState } from "../../components/common";

const RestaurantDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { success, error: showError } = useNotification();

  const { currentRestaurant: restaurant, loading: restaurantLoading } =
    useSelector((state) => state.restaurants);
  const { items: menuItems, loading: menuLoading } = useSelector(
    (state) => state.menu,
  );
  const { user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchRestaurant(id));
    dispatch(fetchMenuItems({ restaurant_id: id }));
  }, [dispatch, id]);

  // Fetch cart once so quantities are known
  useEffect(() => {
    if (user?.role === "customer") dispatch(fetchCart());
  }, [dispatch, user]);

  const getCartQuantity = (menuItemId) => {
    const cartItem = cart?.items?.find((i) => i.menu_item_id === menuItemId);
    return cartItem?.quantity ?? 0;
  };

  const handleAdd = async (item) => {
    if (user?.role !== "customer") {
      showError("Only customers can add items to cart");
      return;
    }
    const result = await dispatch(
      addToCart({ menuItemId: item.id, quantity: 1 }),
    );
    if (addToCart.fulfilled.match(result)) {
      success(`${item.name} added to cart!`);
    } else {
      showError(result.payload || "Failed to add item");
    }
  };

  const handleDecrement = async (item) => {
    const currentQty = getCartQuantity(item.id);
    if (currentQty <= 1) {
      const result = await dispatch(removeFromCart(item.id));
      if (!removeFromCart.fulfilled.match(result)) {
        showError(result.payload || "Failed to remove item");
      }
    } else {
      const result = await dispatch(
        updateCartItem({ menuItemId: item.id, quantity: currentQty - 1 }),
      );
      if (!updateCartItem.fulfilled.match(result)) {
        showError(result.payload || "Failed to update quantity");
      }
    }
  };

  const handleIncrement = async (item) => {
    const currentQty = getCartQuantity(item.id);
    const result = await dispatch(
      updateCartItem({ menuItemId: item.id, quantity: currentQty + 1 }),
    );
    if (!updateCartItem.fulfilled.match(result)) {
      showError(result.payload || "Failed to update quantity");
    }
  };

  if (restaurantLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          icon={<span className="text-3xl">😕</span>}
          title="Restaurant not found"
          description="The restaurant you're looking for doesn't exist."
          action={
            <Button onClick={() => navigate("/restaurants")}>
              Browse Restaurants
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Restaurant Header */}
      <Card className="mb-8 overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-gray-800 flex items-center justify-center">
          <span className="text-7xl">🍽️</span>
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {restaurant.name}
              </h1>
              {restaurant.cuisine_type && (
                <p className="text-lg text-orange-500 font-medium mb-2">
                  {restaurant.cuisine_type}
                </p>
              )}
              {restaurant.location && (
                <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {restaurant.location}
                </p>
              )}
            </div>
            <span
              className={`px-3 py-1 text-sm font-medium rounded-full ${
                restaurant.is_active
                  ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                  : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
              }`}
            >
              {restaurant.is_active ? "Open" : "Closed"}
            </span>
          </div>
        </div>
      </Card>

      {/* Menu Items */}
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Menu
      </h2>

      {menuLoading ? (
        <Spinner size="lg" className="my-12" />
      ) : menuItems.length === 0 ? (
        <EmptyState
          icon={<span className="text-3xl">📋</span>}
          title="No menu items"
          description="This restaurant hasn't added any menu items yet."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map((item) => (
            <Card key={item.id} className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {item.name}
                  </h3>
                  {item.cuisine_type && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {item.cuisine_type}
                    </p>
                  )}
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    item.is_available
                      ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                      : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                  }`}
                >
                  {item.is_available ? "Available" : "Unavailable"}
                </span>
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xl font-bold text-orange-500">
                  ₹{parseFloat(item.price).toFixed(2)}
                </span>
                {user?.role === "customer" &&
                  item.is_available &&
                  restaurant.is_active &&
                  (() => {
                    const qty = getCartQuantity(item.id);
                    return qty === 0 ? (
                      <Button size="sm" onClick={() => handleAdd(item)}>
                        Add to Cart
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDecrement(item)}
                          className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-red-50 hover:border-red-400 hover:text-red-500 transition-colors"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-semibold text-gray-900 dark:text-white">
                          {qty}
                        </span>
                        <button
                          onClick={() => handleIncrement(item)}
                          className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-green-50 hover:border-green-400 hover:text-green-500 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    );
                  })()}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
