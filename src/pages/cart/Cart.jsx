import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchCart,
  removeFromCart,
  clearCart,
  updateCartItem,
} from "../../store/slices/cartSlice";
import { placeOrder } from "../../store/slices/orderSlice";
import { fetchMenuItems } from "../../store/slices/menuSlice";
import { useNotification } from "../../context";
import {
  Card,
  Spinner,
  Button,
  EmptyState,
  Modal,
} from "../../components/common";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { success, error: showError } = useNotification();

  const { cart, loading } = useSelector((state) => state.cart);
  const { items: menuItems } = useSelector((state) => state.menu);
  const { loading: orderLoading } = useSelector((state) => state.orders);

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
    dispatch(fetchMenuItems({}));
  }, [dispatch]);

  const getMenuItem = (menuItemId) => {
    return menuItems.find((item) => item.id === menuItemId);
  };

  const calculateTotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => {
      const menuItem = getMenuItem(item.menu_item_id);
      return (
        total + (menuItem ? parseFloat(menuItem.price) * item.quantity : 0)
      );
    }, 0);
  };

  const handleUpdateQuantity = async (menuItemId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty <= 0) {
      const result = await dispatch(removeFromCart(menuItemId));
      if (removeFromCart.fulfilled.match(result)) {
        success("Item removed from cart");
      } else {
        showError(result.payload || "Failed to remove item");
      }
    } else {
      const result = await dispatch(
        updateCartItem({ menuItemId, quantity: newQty }),
      );
      if (!updateCartItem.fulfilled.match(result)) {
        showError(result.payload || "Failed to update quantity");
      }
    }
  };

  const handleRemoveItem = async (menuItemId) => {
    const result = await dispatch(removeFromCart(menuItemId));
    if (removeFromCart.fulfilled.match(result)) {
      success("Item removed from cart");
    } else {
      showError(result.payload || "Failed to remove item");
    }
  };

  const handleClearCart = async () => {
    const result = await dispatch(clearCart());
    if (clearCart.fulfilled.match(result)) {
      success("Cart cleared");
    } else {
      showError(result.payload || "Failed to clear cart");
    }
  };

  const handlePlaceOrder = async () => {
    setShowConfirmModal(false);
    const result = await dispatch(placeOrder());
    if (placeOrder.fulfilled.match(result)) {
      success("Order placed successfully!");
      dispatch(fetchCart());
      navigate("/orders");
    } else {
      showError(result.payload || "Failed to place order");
    }
  };

  if (loading && !cart) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          icon={
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          }
          title="Your cart is empty"
          description="Start adding items from the menu"
          action={
            <Button onClick={() => navigate("/menu")}>Browse Menu</Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Your Cart
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {cart.items.length} item{cart.items.length !== 1 ? "s" : ""} in your
            cart
          </p>
        </div>
        <Button variant="outline" onClick={handleClearCart}>
          Clear Cart
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const menuItem = getMenuItem(item.menu_item_id);
            if (!menuItem) return null;

            return (
              <Card key={item.id} className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">🍴</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                      {menuItem.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      ₹{parseFloat(menuItem.price).toFixed(2)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Quantity stepper */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleUpdateQuantity(
                            item.menu_item_id,
                            item.quantity,
                            -1,
                          )
                        }
                        className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-red-50 hover:border-red-400 hover:text-red-500 transition-colors"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-semibold text-gray-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          handleUpdateQuantity(
                            item.menu_item_id,
                            item.quantity,
                            +1,
                          )
                        }
                        className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-green-50 hover:border-green-400 hover:text-green-500 transition-colors"
                      >
                        +
                      </button>
                    </div>
                    {/* Line total + trash */}
                    <div className="text-right min-w-[70px]">
                      <p className="font-bold text-orange-500">
                        ₹
                        {(parseFloat(menuItem.price) * item.quantity).toFixed(
                          2,
                        )}
                      </p>
                      <button
                        onClick={() => handleRemoveItem(item.menu_item_id)}
                        className="text-xs text-red-400 hover:text-red-600 mt-1"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Order Summary
            </h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span className="text-orange-500">
                    ₹{calculateTotal().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <Button
              className="w-full"
              size="lg"
              onClick={() => setShowConfirmModal(true)}
              loading={orderLoading}
            >
              Place Order
            </Button>
          </Card>
        </div>
      </div>

      {/* Confirm Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Confirm Order"
      >
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Are you sure you want to place this order for ₹
          {calculateTotal().toFixed(2)}?
        </p>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setShowConfirmModal(false)}
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={handlePlaceOrder}
            loading={orderLoading}
          >
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Cart;
