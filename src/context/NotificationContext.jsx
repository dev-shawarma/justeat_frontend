import { createContext, useContext, useState, useCallback } from "react";

const NotificationContext = createContext(null);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within NotificationProvider");
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((message, type = "info") => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  }, []);

  const success = useCallback(
    (message) => addNotification(message, "success"),
    [addNotification],
  );
  const error = useCallback(
    (message) => addNotification(message, "error"),
    [addNotification],
  );
  const info = useCallback(
    (message) => addNotification(message, "info"),
    [addNotification],
  );
  const warning = useCallback(
    (message) => addNotification(message, "warning"),
    [addNotification],
  );

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        success,
        error,
        info,
        warning,
        removeNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
