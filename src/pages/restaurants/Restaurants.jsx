import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchRestaurants } from "../../store/slices/restaurantSlice";
import { Card, Spinner, Input, EmptyState } from "../../components/common";

const Restaurants = () => {
  const dispatch = useDispatch();
  const { items: restaurants, loading } = useSelector(
    (state) => state.restaurants,
  );

  const [filters, setFilters] = useState({
    name: "",
    cuisine: "",
    location: "",
  });

  useEffect(() => {
    dispatch(fetchRestaurants(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  if (loading && restaurants.length === 0) {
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
          Restaurants
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover restaurants near you
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search by name..."
            name="name"
            value={filters.name}
            onChange={handleFilterChange}
          />
          <Input
            placeholder="Cuisine type..."
            name="cuisine"
            value={filters.cuisine}
            onChange={handleFilterChange}
          />
          <Input
            placeholder="Location..."
            name="location"
            value={filters.location}
            onChange={handleFilterChange}
          />
        </div>
      </Card>

      {/* Restaurant Grid */}
      {restaurants.length === 0 ? (
        <EmptyState
          icon={<span className="text-3xl">🍽️</span>}
          title="No restaurants found"
          description="Try adjusting your search filters"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((restaurant) => (
            <Link key={restaurant.id} to={`/restaurants/${restaurant.id}`}>
              <Card className="h-full hover:shadow-lg transition-shadow duration-200 overflow-hidden group">
                <div className="h-40 bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-gray-800 flex items-center justify-center">
                  <span className="text-5xl group-hover:scale-110 transition-transform duration-200">
                    🍽️
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {restaurant.name}
                    </h3>
                    {restaurant.is_active ? (
                      <span className="px-2 py-0.5 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                        Open
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full">
                        Closed
                      </span>
                    )}
                  </div>
                  {restaurant.cuisine_type && (
                    <p className="text-sm text-orange-500 font-medium mb-1">
                      {restaurant.cuisine_type}
                    </p>
                  )}
                  {restaurant.location && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <svg
                        className="w-4 h-4"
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
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Restaurants;
