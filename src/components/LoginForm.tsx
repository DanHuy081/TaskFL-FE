import { useState } from "react";
import { motion } from "motion/react";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { ForgotPasswordModal } from "./ForgotPasswordModal";
import { ResetPasswordModal } from "./ResetPasswordModal";

interface LoginFormProps {
  onLoginSuccess: () => void;
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  
  // Forgot Password modals state
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);

  const validateForm = () => {
    const newErrors: { username?: string; password?: string } =
      {};

    if (!username) {
      newErrors.username = "Tên đăng nhập không được để trống";
    } else if (username.length < 3) {
      newErrors.username =
        "Tên đăng nhập phải có ít nhất 3 ký tự";
    }

    if (!password) {
      newErrors.password = "Mật khẩu không được để trống";
    } else if (password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // API call to .NET backend
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Đăng nhập thất bại");
      }

      const data = await response.json();

      // Log để debug
      console.log("Login response data:", data);

      // Store token
      localStorage.setItem("token", data.token);

      // Fetch user info after login to get role
      try {
        const userInfoResponse = await fetch(
          "https://draconially-tintometric-stevie.ngrok-free.dev/api/Auth/me",
          {
            headers: {
              Authorization: `Bearer ${data.token}`,
              "Content-Type": "application/json",
              "ngrok-skip-browser-warning": "true",
            },
          },
        );

        if (userInfoResponse.ok) {
          const userInfo = await userInfoResponse.json();
          console.log("User info response:", userInfo);
          console.log("Role from API:", userInfo.role);

          const roleToSave = userInfo.role || "User";
          console.log("Role to save:", roleToSave);

          localStorage.setItem("userRole", roleToSave);
          localStorage.setItem("userId", userInfo.userId || "");
          localStorage.setItem("userName", userInfo.userName || username);
          
          console.log("Saved to localStorage - userRole:", localStorage.getItem("userRole"));
        } else {
          console.log("Could not fetch user info, status:", userInfoResponse.status);
          // Fallback: Try to decode JWT token or use default values
          console.log(
            "Could not fetch user info, using default",
          );

          // Handle different API response structures
          let userRole = "User";
          let userId = "";
          let userName = username;

          if (data.user) {
            userRole = data.user.role || "User";
            userId = data.user.userId || "";
            userName = data.user.userName || username;
          } else if (data.role) {
            userRole = data.role;
            userId = data.userId || "";
            userName = data.userName || username;
          }

          localStorage.setItem("userRole", userRole);
          localStorage.setItem("userId", userId);
          localStorage.setItem("userName", userName);
        }
      } catch (userInfoError) {
        console.error(
          "Error fetching user info:",
          userInfoError,
        );
        // Set default values
        localStorage.setItem("userRole", "User");
        localStorage.setItem("userId", "");
        localStorage.setItem("userName", username);
      }

      console.log(
        "Final saved userRole:",
        localStorage.getItem("userRole"),
      );

      toast.success("Đăng nhập thành công!", {
        description: "Chào mừng bạn trở lại",
      });

      // Redirect to dashboard
      onLoginSuccess();
    } catch (error) {
      toast.error("Đăng nhập thất bại", {
        description: "Tên đăng nhập hoặc mật khẩu không đúng",
      });
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <motion.form
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3 }}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* Username field */}
        <div>
          <label
            htmlFor="login-username"
            className="block mb-2 text-gray-700"
          >
            Tên đăng nhập
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <User className="w-5 h-5" />
            </div>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setErrors({ ...errors, username: undefined });
              }}
              placeholder="username"
              className={`w-full pl-11 pr-4 py-3 rounded-xl border ${
                errors.username
                  ? "border-red-300 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              } focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all`}
            />
          </div>
          {errors.username && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 text-red-500 flex items-center gap-1"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{errors.username}</span>
            </motion.p>
          )}
        </div>

        {/* Password field */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="login-password"
              className="text-gray-700"
            >
              Mật khẩu
            </label>
            <button
              type="button"
              className="text-blue-600 hover:text-blue-700 transition-colors"
              onClick={() => setShowForgotPasswordModal(true)}
            >
              Quên mật khẩu?
            </button>
          </div>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Lock className="w-5 h-5" />
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors({ ...errors, password: undefined });
              }}
              placeholder="••••••••"
              className={`w-full pl-11 pr-12 py-3 rounded-xl border ${
                errors.password
                  ? "border-red-300 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              } focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
          {errors.password && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 text-red-500 flex items-center gap-1"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{errors.password}</span>
            </motion.p>
          )}
        </div>

        {/* Remember me */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="remember"
              type="checkbox"
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label
              htmlFor="remember"
              className="ml-2 text-gray-700"
            >
              Ghi nhớ đăng nhập
            </label>
          </div>
          <button
            type="button"
            onClick={() => setShowResetPasswordModal(true)}
            className="text-xs text-gray-500 hover:text-purple-600 transition-colors"
          >
            Đã có reset token?
          </button>
        </div>

        {/* Submit button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Đang xử lý...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Đăng nhập</span>
            </>
          )}
        </motion.button>

        {/* Social login */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 bg-white text-gray-500">
              Hoặc đăng nhập với
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            className="py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-gray-700">Google</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            className="py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="#1877F2"
              viewBox="0 0 24 24"
            >
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            <span className="text-gray-700">Facebook</span>
          </motion.button>
        </div>
      </motion.form>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={showForgotPasswordModal}
        onClose={() => setShowForgotPasswordModal(false)}
        onSuccess={() => {
          setShowForgotPasswordModal(false);
          // Auto-open Reset Password modal after successful forgot password
          setShowResetPasswordModal(true);
        }}
      />

      {/* Reset Password Modal */}
      <ResetPasswordModal
        isOpen={showResetPasswordModal}
        onClose={() => setShowResetPasswordModal(false)}
        onSuccess={() => {
          setShowResetPasswordModal(false);
          // Auto-focus on login form after successful reset
          toast.success("Bạn có thể đăng nhập với mật khẩu mới!");
        }}
      />
    </>
  );
}