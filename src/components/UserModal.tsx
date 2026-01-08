import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  User,
  Mail,
  Lock,
  Shield,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface User {
  userId: string;
  userName: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
}

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  user: User | null;
  isEditing: boolean;
}

export function UserModal({
  isOpen,
  onClose,
  onSave,
  user,
  isEditing,
}: UserModalProps) {
  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    fullName: "",
    password: "",
    confirmPassword: "",
    role: "User",
    isActive: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    [key: string]: string;
  }>({});

  useEffect(() => {
    if (isOpen) {
      if (isEditing && user) {
        setFormData({
          userName: user.userName,
          email: user.email,
          fullName: user.fullName,
          password: "",
          confirmPassword: "",
          role: user.role,
          isActive: user.isActive,
        });
      } else {
        setFormData({
          userName: "",
          email: "",
          fullName: "",
          password: "",
          confirmPassword: "",
          role: "User",
          isActive: true,
        });
      }
      setErrors({});
    }
  }, [isOpen, isEditing, user]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.userName) {
      newErrors.userName = "Tên đăng nhập không được để trống";
    } else if (formData.userName.length < 3) {
      newErrors.userName =
        "Tên đăng nhập phải có ít nhất 3 ký tự";
    }

    if (!formData.fullName) {
      newErrors.fullName = "Họ tên không được để trống";
    }

    if (!formData.email) {
      newErrors.email = "Email không được để trống";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    if (!isEditing) {
      if (!formData.password) {
        newErrors.password = "Mật khẩu không được để trống";
      } else if (formData.password.length < 6) {
        newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword =
          "Vui lòng xác nhận mật khẩu";
      } else if (
        formData.password !== formData.confirmPassword
      ) {
        newErrors.confirmPassword =
          "Mật khẩu xác nhận không khớp";
      }
    } else if (formData.password) {
      if (formData.password.length < 6) {
        newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword =
          "Mật khẩu xác nhận không khớp";
      }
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
      const token = localStorage.getItem("token");
      const url = isEditing
        ? `https://draconially-tintometric-stevie.ngrok-free.dev/api/Users/${user?.userId}`
        : "https://draconially-tintometric-stevie.ngrok-free.dev/api/Users";

      const body: any = {
        userName: formData.userName,
        email: formData.email,
        fullName: formData.fullName,
        role: formData.role,
        isActive: formData.isActive,
      };

      if (!isEditing || formData.password) {
        body.password = formData.password;
      }

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        toast.success(
          isEditing ? "Cập nhật thành công" : "Tạo thành công",
          {
            description: isEditing
              ? `Đã cập nhật người dùng ${formData.userName}`
              : `Đã tạo người dùng ${formData.userName}`,
          },
        );
        onSave();
      } else {
        const errorData = await response.json();
        toast.error(
          isEditing ? "Cập nhật thất bại" : "Tạo thất bại",
          {
            description: errorData.message || "Có lỗi xảy ra",
          },
        );
      }
    } catch (error) {
      console.error("Error saving user:", error);
      toast.error("Lỗi", {
        description: "Không thể kết nối đến server",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h2 className="text-white">
              {isEditing
                ? "Chỉnh sửa người dùng"
                : "Thêm người dùng mới"}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <form
            onSubmit={handleSubmit}
            className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]"
          >
            <div className="space-y-4">
              {/* Username */}
              <div>
                <label className="block mb-2 text-gray-700">
                  Tên đăng nhập{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={formData.userName}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        userName: e.target.value,
                      })
                    }
                    disabled={isEditing}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.userName
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300"
                    } ${isEditing ? "bg-gray-100 cursor-not-allowed" : ""}`}
                    placeholder="username"
                  />
                </div>
                {errors.userName && (
                  <p className="mt-1 text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.userName}</span>
                  </p>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label className="block mb-2 text-gray-700">
                  Họ và tên{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fullName: e.target.value,
                      })
                    }
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.fullName
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300"
                    }`}
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block mb-2 text-gray-700">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.email
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300"
                    }`}
                    placeholder="example@email.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block mb-2 text-gray-700">
                  Mật khẩu{" "}
                  {!isEditing && (
                    <span className="text-red-500">*</span>
                  )}
                  {isEditing && (
                    <span className="text-gray-500">
                      (Để trống nếu không đổi)
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    className={`w-full pl-10 pr-12 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.password
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300"
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              {(!isEditing || formData.password) && (
                <div>
                  <label className="block mb-2 text-gray-700">
                    Xác nhận mật khẩu{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className={`w-full pl-10 pr-12 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.confirmPassword
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword,
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{errors.confirmPassword}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Role */}
              <div>
                <label className="block mb-2 text-gray-700">
                  Vai trò{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Shield className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.value,
                      })
                    }
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="User">User</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              {/* Active Status */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      isActive: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="isActive"
                  className="text-gray-700"
                >
                  Kích hoạt tài khoản
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center gap-3 mt-6 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? "Đang xử lý..."
                  : isEditing
                    ? "Cập nhật"
                    : "Tạo mới"}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}