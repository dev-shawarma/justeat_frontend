import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMenuItems } from "../../store/slices/menuSlice";
import {
  addToCart,
  fetchCart,
  removeFromCart,
  updateCartItem,
} from "../../store/slices/cartSlice";
import { useNotification } from "../../context";
import {
  Card,
  Spinner,
  Input,
  Button,
  EmptyState,
} from "../../components/common";

const Menu = () => {
  const dispatch = useDispatch();
  const { success, error: showError } = useNotification();
  const { items: menuItems, loading } = useSelector((state) => state.menu);
  const { user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const [filters, setFilters] = useState({
    cuisine: "",
    max_price: "",
  });

  useEffect(() => {
    const params = {};
    if (filters.cuisine) params.cuisine = filters.cuisine;
    if (filters.max_price) params.max_price = filters.max_price;
    dispatch(fetchMenuItems(params));
  }, [dispatch, filters]);

  // Fetch cart once so we know current quantities
  useEffect(() => {
    if (user?.role === "customer") dispatch(fetchCart());
  }, [dispatch, user]);

  const getCartQuantity = (menuItemId) => {
    const cartItem = cart?.items?.find((i) => i.menu_item_id === menuItemId);
    return cartItem?.quantity ?? 0;
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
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

  if (loading && menuItems.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Menu
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Browse all available dishes
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            placeholder="Filter by cuisine..."
            name="cuisine"
            value={filters.cuisine}
            onChange={handleFilterChange}
          />
          <Input
            type="number"
            placeholder="Max price..."
            name="max_price"
            value={filters.max_price}
            onChange={handleFilterChange}
            min="0"
            step="0.01"
          />
        </div>
      </Card>

      {/* Menu Items Grid */}
      {menuItems.length === 0 ? (
        <EmptyState
          icon={<span className="text-3xl">🍕</span>}
          title="No menu items found"
          description="Try adjusting your filters"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map((item) => (
            <Card
              key={item.id}
              className="p-5 hover:shadow-lg transition-shadow duration-200"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">🍴</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                    {item.name}
                  </h3>
                  {item.cuisine_type && (
                    <p className="text-sm text-orange-500 font-medium">
                      {item.cuisine_type}
                    </p>
                  )}
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${
                      item.is_available
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                        : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                    }`}
                  >
                    {item.is_available ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <span className="text-xl font-bold text-orange-500">
                  ₹{parseFloat(item.price).toFixed(2)}
                </span>
                {user?.role === "customer" &&
                  item.is_available &&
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

export default Menu;
