import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
} from "../../store/slices/restaurantSlice";
import {
  fetchRestaurantOrders,
  updateOrderStatus,
} from "../../store/slices/orderSlice";
import {
  fetchMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../../store/slices/menuSlice";
import { useNotification } from "../../context";
import {
  Card,
  Button,
  Input,
  Modal,
  Spinner,
  EmptyState,
} from "../../components/common";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { success, error: showError } = useNotification();

  const { user } = useSelector((state) => state.auth);
  const { items: restaurants, loading: restaurantLoading } = useSelector(
    (state) => state.restaurants,
  );
  const { orders, loading: ordersLoading } = useSelector(
    (state) => state.orders,
  );
  const { items: menuItems, loading: menuLoading } = useSelector(
    (state) => state.menu,
  );

  const [activeTab, setActiveTab] = useState("restaurants");
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  // Modals
  const [showRestaurantModal, setShowRestaurantModal] = useState(false);
  const [showMenuItemModal, setShowMenuItemModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [editingMenuItem, setEditingMenuItem] = useState(null);

  // Form states
  const [restaurantForm, setRestaurantForm] = useState({
    name: "",
    location: "",
    cuisine_type: "",
  });
  const [menuItemForm, setMenuItemForm] = useState({
    name: "",
    price: "",
    cuisine_type: "",
    restaurant_id: "",
  });

  const myRestaurants = restaurants.filter((r) => r.owner_id === user?.id);

  useEffect(() => {
    dispatch(fetchRestaurants({}));
  }, [dispatch]);

  useEffect(() => {
    if (selectedRestaurant) {
      dispatch(fetchRestaurantOrders(selectedRestaurant.id));
      dispatch(fetchMenuItems({ restaurant_id: selectedRestaurant.id }));
    }
  }, [dispatch, selectedRestaurant]);

  // Restaurant handlers
  const handleOpenRestaurantModal = (restaurant = null) => {
    if (restaurant) {
      setEditingRestaurant(restaurant);
      setRestaurantForm({
        name: restaurant.name,
        location: restaurant.location || "",
        cuisine_type: restaurant.cuisine_type || "",
      });
    } else {
      setEditingRestaurant(null);
      setRestaurantForm({ name: "", location: "", cuisine_type: "" });
    }
    setShowRestaurantModal(true);
  };

  const handleSaveRestaurant = async (e) => {
    e.preventDefault();

    if (editingRestaurant) {
      const result = await dispatch(
        updateRestaurant({
          id: editingRestaurant.id,
          data: restaurantForm,
        }),
      );
      if (updateRestaurant.fulfilled.match(result)) {
        success("Restaurant updated!");
        setShowRestaurantModal(false);
      } else {
        showError(result.payload || "Failed to update");
      }
    } else {
      const result = await dispatch(createRestaurant(restaurantForm));
      if (createRestaurant.fulfilled.match(result)) {
        success("Restaurant created!");
        setShowRestaurantModal(false);
      } else {
        showError(result.payload || "Failed to create");
      }
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (window.confirm("Are you sure you want to delete this restaurant?")) {
      const result = await dispatch(deleteRestaurant(id));
      if (deleteRestaurant.fulfilled.match(result)) {
        success("Restaurant deleted");
        if (selectedRestaurant?.id === id) {
          setSelectedRestaurant(null);
        }
      } else {
        showError(result.payload || "Failed to delete");
      }
    }
  };

  // Menu item handlers
  const handleOpenMenuItemModal = (item = null) => {
    if (item) {
      setEditingMenuItem(item);
      setMenuItemForm({
        name: item.name,
        price: item.price,
        cuisine_type: item.cuisine_type || "",
        restaurant_id: item.restaurant_id,
      });
    } else {
      setEditingMenuItem(null);
      setMenuItemForm({
        name: "",
        price: "",
        cuisine_type: "",
        restaurant_id: selectedRestaurant?.id || "",
      });
    }
    setShowMenuItemModal(true);
  };

  const handleSaveMenuItem = async (e) => {
    e.preventDefault();

    const data = {
      ...menuItemForm,
      price: parseFloat(menuItemForm.price),
      restaurant_id: parseInt(menuItemForm.restaurant_id),
    };

    if (editingMenuItem) {
      const result = await dispatch(
        updateMenuItem({
          id: editingMenuItem.id,
          data,
        }),
      );
      if (updateMenuItem.fulfilled.match(result)) {
        success("Menu item updated!");
        setShowMenuItemModal(false);
        dispatch(fetchMenuItems({ restaurant_id: selectedRestaurant.id }));
      } else {
        showError(result.payload || "Failed to update");
      }
    } else {
      const result = await dispatch(createMenuItem(data));
      if (createMenuItem.fulfilled.match(result)) {
        success("Menu item created!");
        setShowMenuItemModal(false);
        dispatch(fetchMenuItems({ restaurant_id: selectedRestaurant.id }));
      } else {
        showError(result.payload || "Failed to create");
      }
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (window.confirm("Are you sure you want to delete this menu item?")) {
      const result = await dispatch(deleteMenuItem(id));
      if (deleteMenuItem.fulfilled.match(result)) {
        success("Menu item deleted");
      } else {
        showError(result.payload || "Failed to delete");
      }
    }
  };

  // Order handlers
  const handleUpdateOrderStatus = async (orderId, status) => {
    const result = await dispatch(updateOrderStatus({ orderId, status }));
    if (updateOrderStatus.fulfilled.match(result)) {
      success("Order status updated!");
    } else {
      showError(result.payload || "Failed to update status");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
      case "confirmed":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400";
      case "delivered":
        return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400";
    }
  };

  if (restaurantLoading && restaurants.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Owner Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your restaurants, menu, and orders
          </p>
        </div>
        <Button onClick={() => handleOpenRestaurantModal()}>
          Add Restaurant
        </Button>
      </div>

      {/* My Restaurants */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          My Restaurants
        </h2>
        {myRestaurants.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={<span className="text-3xl">🏪</span>}
              title="No restaurants"
              description="Create your first restaurant to get started"
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myRestaurants.map((restaurant) => (
              <Card
                key={restaurant.id}
                className={`p-4 cursor-pointer transition-all ${
                  selectedRestaurant?.id === restaurant.id
                    ? "ring-2 ring-orange-500"
                    : "hover:shadow-md"
                }`}
                onClick={() => setSelectedRestaurant(restaurant)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {restaurant.name}
                    </h3>
                    {restaurant.cuisine_type && (
                      <p className="text-sm text-orange-500">
                        {restaurant.cuisine_type}
                      </p>
                    )}
                    {restaurant.location && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {restaurant.location}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                      restaurant.is_active
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                        : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                    }`}
                  >
                    {restaurant.is_active ? "Open" : "Closed"}
                  </span>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenRestaurantModal(restaurant);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteRestaurant(restaurant.id);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Selected Restaurant Details */}
      {selectedRestaurant && (
        <div className="space-y-8">
          {/* Tabs */}
          <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
            <button
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === "orders"
                  ? "border-orange-500 text-orange-500"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
              onClick={() => setActiveTab("orders")}
            >
              Orders
            </button>
            <button
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === "menu"
                  ? "border-orange-500 text-orange-500"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
              onClick={() => setActiveTab("menu")}
            >
              Menu Items
            </button>
          </div>

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Orders for {selectedRestaurant.name}
              </h2>
              {ordersLoading ? (
                <Spinner size="lg" className="my-8" />
              ) : orders.length === 0 ? (
                <Card className="p-6">
                  <EmptyState
                    icon={<span className="text-3xl">📦</span>}
                    title="No orders yet"
                    description="Orders for this restaurant will appear here"
                  />
                </Card>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id} className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            Order #{order.id}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${getStatusColor(order.status)}`}
                          >
                            {order.status}
                          </span>
                          <span className="font-bold text-orange-500">
                            ₹{parseFloat(order.total_price).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Order Items */}
                      {order.items && order.items.length > 0 && (
                        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 mb-4">
                          <div className="space-y-2">
                            {order.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex justify-between text-sm"
                              >
                                <span className="text-gray-700 dark:text-gray-300">
                                  {item.quantity}x Item #{item.menu_item_id}
                                </span>
                                <span className="text-gray-500">
                                  ₹{parseFloat(item.unit_price).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Status Actions */}
                      <div className="flex gap-2 flex-wrap">
                        {order.status === "pending" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              handleUpdateOrderStatus(order.id, "confirmed")
                            }
                          >
                            Confirm Order
                          </Button>
                        )}
                        {order.status === "confirmed" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              handleUpdateOrderStatus(order.id, "delivered")
                            }
                          >
                            Mark Delivered
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Menu Items Tab */}
          {activeTab === "menu" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Menu Items for {selectedRestaurant.name}
                </h2>
                <Button onClick={() => handleOpenMenuItemModal()}>
                  Add Menu Item
                </Button>
              </div>
              {menuLoading ? (
                <Spinner size="lg" className="my-8" />
              ) : menuItems.length === 0 ? (
                <Card className="p-6">
                  <EmptyState
                    icon={<span className="text-3xl">🍽️</span>}
                    title="No menu items"
                    description="Add your first menu item"
                  />
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {menuItems.map((item) => (
                    <Card key={item.id} className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {item.name}
                          </h3>
                          {item.cuisine_type && (
                            <p className="text-sm text-gray-500">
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
                      <p className="text-xl font-bold text-orange-500 mb-4">
                        ₹{parseFloat(item.price).toFixed(2)}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenMenuItemModal(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDeleteMenuItem(item.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Restaurant Modal */}
      <Modal
        isOpen={showRestaurantModal}
        onClose={() => setShowRestaurantModal(false)}
        title={editingRestaurant ? "Edit Restaurant" : "Add Restaurant"}
      >
        <form onSubmit={handleSaveRestaurant} className="space-y-4">
          <Input
            label="Name"
            value={restaurantForm.name}
            onChange={(e) =>
              setRestaurantForm({ ...restaurantForm, name: e.target.value })
            }
            required
          />
          <Input
            label="Location"
            value={restaurantForm.location}
            onChange={(e) =>
              setRestaurantForm({ ...restaurantForm, location: e.target.value })
            }
          />
          <Input
            label="Cuisine Type"
            value={restaurantForm.cuisine_type}
            onChange={(e) =>
              setRestaurantForm({
                ...restaurantForm,
                cuisine_type: e.target.value,
              })
            }
          />
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setShowRestaurantModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              loading={restaurantLoading}
            >
              {editingRestaurant ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Menu Item Modal */}
      <Modal
        isOpen={showMenuItemModal}
        onClose={() => setShowMenuItemModal(false)}
        title={editingMenuItem ? "Edit Menu Item" : "Add Menu Item"}
      >
        <form onSubmit={handleSaveMenuItem} className="space-y-4">
          <Input
            label="Name"
            value={menuItemForm.name}
            onChange={(e) =>
              setMenuItemForm({ ...menuItemForm, name: e.target.value })
            }
            required
          />
          <Input
            label="Price"
            type="number"
            step="0.01"
            min="0"
            value={menuItemForm.price}
            onChange={(e) =>
              setMenuItemForm({ ...menuItemForm, price: e.target.value })
            }
            required
          />
          <Input
            label="Cuisine Type"
            value={menuItemForm.cuisine_type}
            onChange={(e) =>
              setMenuItemForm({ ...menuItemForm, cuisine_type: e.target.value })
            }
          />
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setShowMenuItemModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={menuLoading}>
              {editingMenuItem ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
