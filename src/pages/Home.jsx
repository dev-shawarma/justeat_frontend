import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button } from "../components/common";

const Home = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-950" />
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Delicious food,
              <span className="text-orange-500"> delivered</span> to you
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 dark:text-gray-400 mb-8">
              Order from your favorite restaurants and get your food delivered
              fast. Fresh, hot, and ready when you are.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link to="/restaurants">
                  <Button size="lg">Browse Restaurants</Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button size="lg">Get Started</Button>
                </Link>
              )}
              <Link to="/menu">
                <Button variant="outline" size="lg">
                  View Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Why Choose JustEat?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🚀</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Fast Delivery
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Get your food delivered hot and fresh in no time.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🍕</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Wide Selection
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Choose from hundreds of restaurants and cuisines.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💳</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Easy Payments
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Secure and convenient payment options.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-orange-500">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to order?
          </h2>
          <p className="text-orange-100 mb-8 text-lg">
            Join thousands of happy customers ordering with JustEat.
          </p>
          {!isAuthenticated && (
            <Link to="/login">
              <Button variant="secondary" size="lg">
                Sign In Now
              </Button>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
