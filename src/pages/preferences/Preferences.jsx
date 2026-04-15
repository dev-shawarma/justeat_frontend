import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchPreferences,
  addPreference,
  fetchRecommendations,
} from "../../store/slices/preferenceSlice";
import { fetchRestaurants } from "../../store/slices/restaurantSlice";
import { useNotification } from "../../context";
import {
  Card,
  Spinner,
  Input,
  Button,
  Modal,
  EmptyState,
} from "../../components/common";
import { Link } from "react-router-dom";

const Preferences = () => {
  const dispatch = useDispatch();
  const { success, error: showError } = useNotification();

  const { preferences, recommendations, loading } = useSelector(
    (state) => state.preferences,
  );
  const { items: restaurants } = useSelector((state) => state.restaurants);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newPreference, setNewPreference] = useState({
    favourite_restaurant_id: "",
    favourite_cuisine: "",
    dietary_restrictions: "",
  });

  useEffect(() => {
    dispatch(fetchPreferences());
    dispatch(fetchRecommendations());
    dispatch(fetchRestaurants({}));
  }, [dispatch]);

  const handleAddPreference = async (e) => {
    e.preventDefault();

    const data = {};
    if (newPreference.favourite_restaurant_id) {
      data.favourite_restaurant_id = parseInt(
        newPreference.favourite_restaurant_id,
      );
    }
    if (newPreference.favourite_cuisine) {
      data.favourite_cuisine = newPreference.favourite_cuisine;
    }
    if (newPreference.dietary_restrictions) {
      data.dietary_restrictions = newPreference.dietary_restrictions;
    }

    const result = await dispatch(addPreference(data));
    if (addPreference.fulfilled.match(result)) {
      success("Preference added successfully!");
      setShowAddModal(false);
      setNewPreference({
        favourite_restaurant_id: "",
        favourite_cuisine: "",
        dietary_restrictions: "",
      });
      dispatch(fetchRecommendations());
    } else {
      showError(result.payload || "Failed to add preference");
    }
  };

  const getRestaurantName = (id) => {
    const restaurant = restaurants.find((r) => r.id === id);
    return restaurant?.name || `Restaurant #${id}`;
  };

  if (loading && preferences.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Preferences
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your food preferences
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>Add Preference</Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* My Preferences */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            My Preferences
          </h2>
          {preferences.length === 0 ? (
            <Card className="p-6">
              <EmptyState
                icon={<span className="text-3xl">⚙️</span>}
                title="No preferences set"
                description="Add your preferences to get personalized recommendations"
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {preferences.map((pref) => (
                <Card key={pref.id} className="p-5">
                  <div className="space-y-3">
                    {pref.favourite_restaurant_id && (
                      <div className="flex items-center gap-3">
                        <span className="text-xl">🏪</span>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Favourite Restaurant
                          </p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {getRestaurantName(pref.favourite_restaurant_id)}
                          </p>
                        </div>
                      </div>
                    )}
                    {pref.favourite_cuisine && (
                      <div className="flex items-center gap-3">
                        <span className="text-xl">🍽️</span>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Favourite Cuisine
                          </p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {pref.favourite_cuisine}
                          </p>
                        </div>
                      </div>
                    )}
                    {pref.dietary_restrictions && (
                      <div className="flex items-center gap-3">
                        <span className="text-xl">🥗</span>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Dietary Restrictions
                          </p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {pref.dietary_restrictions}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Recommended Restaurants
          </h2>
          {recommendations.length === 0 ? (
            <Card className="p-6">
              <EmptyState
                icon={<span className="text-3xl">🎯</span>}
                title="No recommendations"
                description="Add preferences to get personalized recommendations"
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {recommendations.map((restaurant) => (
                <Link key={restaurant.id} to={`/restaurants/${restaurant.id}`}>
                  <Card className="p-5 hover:shadow-lg transition-shadow duration-200">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                        <span className="text-2xl">🍽️</span>
                      </div>
                      <div className="flex-1">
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
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Preference Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Preference"
      >
        <form onSubmit={handleAddPreference} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Favourite Restaurant
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              value={newPreference.favourite_restaurant_id}
              onChange={(e) =>
                setNewPreference({
                  ...newPreference,
                  favourite_restaurant_id: e.target.value,
                })
              }
            >
              <option value="">Select a restaurant</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Favourite Cuisine"
            placeholder="e.g., Italian, Chinese, Mexican"
            value={newPreference.favourite_cuisine}
            onChange={(e) =>
              setNewPreference({
                ...newPreference,
                favourite_cuisine: e.target.value,
              })
            }
          />

          <Input
            label="Dietary Restrictions"
            placeholder="e.g., Vegetarian, Gluten-free"
            value={newPreference.dietary_restrictions}
            onChange={(e) =>
              setNewPreference({
                ...newPreference,
                dietary_restrictions: e.target.value,
              })
            }
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={loading}>
              Add Preference
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Preferences;
