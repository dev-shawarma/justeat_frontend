import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { resetPassword, clearError } from "../../store/slices/authSlice";
import { useNotification } from "../../context";
import { Button, Input, Card } from "../../components/common";

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { success, error: showError } = useNotification();
  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) dispatch(clearError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      showError("Passwords do not match");
      return;
    }

    const result = await dispatch(
      resetPassword({
        email: formData.email,
        newPassword: formData.newPassword,
      }),
    );

    if (resetPassword.fulfilled.match(result)) {
      success("Password reset successful! Please login.");
      navigate("/login");
    } else {
      showError(result.payload || "Password reset failed");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <span className="text-4xl">🔐</span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-4">
            Reset Password
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Enter your email and new password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input
            label="New Password"
            type="password"
            name="newPassword"
            placeholder="••••••••"
            value={formData.newPassword}
            onChange={handleChange}
            required
            minLength={5}
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {error && (
            <p className="text-sm text-red-500 dark:text-red-400 text-center">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Reset Password
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="text-sm text-orange-500 hover:text-orange-600 transition-colors"
          >
            Back to login
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default ResetPassword;
