import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogIn, UserPlus } from 'lucide-react';
import { Toaster } from 'sonner@2.0.3';
import { LandingPage } from './components/LandingPage';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { Dashboard } from './components/Dashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ChatProvider } from './contexts/ChatContext';

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    if (token) {
      setIsAuthenticated(true);
      setUserRole(role || 'user');
      setShowLanding(false); // Skip landing page if already authenticated
    }
  }, []);

  const handleLoginSuccess = () => {
    const role = localStorage.getItem('userRole') || 'user';
    setIsAuthenticated(true);
    setUserRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    setIsAuthenticated(false);
    setUserRole('');
  };

  // Show Landing Page first
  if (showLanding && !isAuthenticated) {
    return (
      <>
        <Toaster position="top-right" richColors />
        <LandingPage onGetStarted={() => setShowLanding(false)} />
      </>
    );
  }

  // Show Admin Dashboard if user is admin
  if (isAuthenticated && userRole.toLowerCase() === 'admin') {
    return (
      <>
        <Toaster position="top-right" richColors />
        <AdminDashboard onLogout={handleLogout} />
      </>
    );
  }

  // Show Dashboard if authenticated
  if (isAuthenticated) {
    return (
      <ChatProvider>
        <Toaster position="top-right" richColors />
        <Dashboard onLogout={handleLogout} />
      </ChatProvider>
    );
  }

  // Show Login/Register forms
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <motion.div
            className="inline-block mb-4"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-lg">
              <User className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <h1 className="text-gray-800 mb-2">Chào mừng bạn!</h1>
          <p className="text-gray-600">
            {isLogin ? 'Đăng nhập để tiếp tục' : 'Tạo tài khoản mới'}
          </p>
        </motion.div>

        <motion.div
          layout
          className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Tab switcher */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setIsLogin(true)}
              className="flex-1 py-4 relative transition-colors"
            >
              <span className={`flex items-center justify-center gap-2 transition-colors ${
                isLogin ? 'text-blue-600' : 'text-gray-400'
              }`}>
                <LogIn className="w-5 h-5" />
                <span>Đăng nhập</span>
              </span>
              {isLogin && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className="flex-1 py-4 relative transition-colors"
            >
              <span className={`flex items-center justify-center gap-2 transition-colors ${
                !isLogin ? 'text-purple-600' : 'text-gray-400'
              }`}>
                <UserPlus className="w-5 h-5" />
                <span>Đăng ký</span>
              </span>
              {!isLogin && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          </div>

          {/* Forms */}
          <div className="p-8">
            <AnimatePresence mode="wait">
              {isLogin ? (
                <LoginForm key="login" onLoginSuccess={handleLoginSuccess} />
              ) : (
                <RegisterForm key="register" />
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-6 text-gray-600"
        >
          {isLogin ? (
            <>
              Chưa có tài khoản?{' '}
              <button
                onClick={() => setIsLogin(false)}
                className="text-purple-600 hover:text-purple-700 transition-colors"
              >
                Đăng ký ngay
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{' '}
              <button
                onClick={() => setIsLogin(true)}
                className="text-blue-600 hover:text-blue-700 transition-colors"
              >
                Đăng nhập
              </button>
            </>
          )}
        </motion.p>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}