import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle, AtSign } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function RegisterForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      fullName?: string;
      username?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!formData.fullName) {
      newErrors.fullName = 'Họ tên không được để trống';
    } else if (formData.fullName.length < 2) {
      newErrors.fullName = 'Họ tên phải có ít nhất 2 ký tự';
    }

    if (!formData.username) {
      newErrors.username = 'Tên đăng nhập không được để trống';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Tên đăng nhập phải có ít nhất 3 ký tự';
    }

    if (!formData.email) {
      newErrors.email = 'Email không được để trống';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email không hợp lệ';
    }

    if (!formData.password) {
      newErrors.password = 'Mật khẩu không được để trống';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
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
      const response = await fetch('https://draconially-tintometric-stevie.ngrok-free.dev/api/Auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        throw new Error('Đăng ký thất bại');
      }

      const data = await response.json();

      toast.success('Đăng ký thành công!', {
        description: 'Tài khoản của bạn đã được tạo',
      });

      // Handle success (auto login or redirect to login)
      console.log('Registration successful:', data);

      // Reset form
      setFormData({
        fullName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      });

    } catch (error) {
      toast.error('Đăng ký thất bại', {
        description: 'Tên đăng nhập hoặc email này có thể đã được sử dụng',
      });
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({ ...formData, [field]: e.target.value });
    setErrors({ ...errors, [field]: undefined });
  };

  return (
    <motion.form
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {/* Full Name field */}
      <div>
        <label htmlFor="register-fullname" className="block mb-2 text-gray-700">
          Họ và tên
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <User className="w-5 h-5" />
          </div>
          <input
            id="register-fullname"
            type="text"
            value={formData.fullName}
            onChange={handleInputChange('fullName')}
            placeholder="Nguyễn Văn A"
            className={`w-full pl-11 pr-4 py-3 rounded-xl border ${
              errors.fullName ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all`}
          />
        </div>
        {errors.fullName && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 text-red-500 flex items-center gap-1"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{errors.fullName}</span>
          </motion.p>
        )}
      </div>

      {/* Username field */}
      <div>
        <label htmlFor="register-username" className="block mb-2 text-gray-700">
          Tên đăng nhập
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <AtSign className="w-5 h-5" />
          </div>
          <input
            id="register-username"
            type="text"
            value={formData.username}
            onChange={handleInputChange('username')}
            placeholder="nguyenvana"
            className={`w-full pl-11 pr-4 py-3 rounded-xl border ${
              errors.username ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all`}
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

      {/* Email field */}
      <div>
        <label htmlFor="register-email" className="block mb-2 text-gray-700">
          Email
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Mail className="w-5 h-5" />
          </div>
          <input
            id="register-email"
            type="email"
            value={formData.email}
            onChange={handleInputChange('email')}
            placeholder="example@email.com"
            className={`w-full pl-11 pr-4 py-3 rounded-xl border ${
              errors.email ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all`}
          />
        </div>
        {errors.email && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 text-red-500 flex items-center gap-1"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{errors.email}</span>
          </motion.p>
        )}
      </div>

      {/* Password field */}
      <div>
        <label htmlFor="register-password" className="block mb-2 text-gray-700">
          Mật khẩu
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Lock className="w-5 h-5" />
          </div>
          <input
            id="register-password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleInputChange('password')}
            placeholder="••••••••"
            className={`w-full pl-11 pr-12 py-3 rounded-xl border ${
              errors.password ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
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

      {/* Confirm Password field */}
      <div>
        <label htmlFor="register-confirm-password" className="block mb-2 text-gray-700">
          Xác nhận mật khẩu
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Lock className="w-5 h-5" />
          </div>
          <input
            id="register-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleInputChange('confirmPassword')}
            placeholder="••••••••"
            className={`w-full pl-11 pr-12 py-3 rounded-xl border ${
              errors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 text-red-500 flex items-center gap-1"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{errors.confirmPassword}</span>
          </motion.p>
        )}
      </div>

      {/* Terms and conditions */}
      <div className="flex items-start">
        <input
          id="terms"
          type="checkbox"
          className="w-4 h-4 mt-1 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
        />
        <label htmlFor="terms" className="ml-2 text-gray-700">
          Tôi đồng ý với{' '}
          <button type="button" className="text-purple-600 hover:text-purple-700">
            Điều khoản dịch vụ
          </button>{' '}
          và{' '}
          <button type="button" className="text-purple-600 hover:text-purple-700">
            Chính sách bảo mật
          </button>
        </label>
      </div>

      {/* Submit button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={isLoading}
        className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Đang xử lý...</span>
          </>
        ) : (
          <>
            <CheckCircle className="w-5 h-5" />
            <span>Đăng ký</span>
          </>
        )}
      </motion.button>

      {/* Social register */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="px-4 bg-white text-gray-500">Hoặc đăng ký với</span>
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
          <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          <span className="text-gray-700">Facebook</span>
        </motion.button>
      </div>
    </motion.form>
  );
}