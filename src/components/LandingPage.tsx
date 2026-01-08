import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Users, 
  Layers, 
  ListChecks, 
  BarChart3, 
  Zap, 
  Shield, 
  ArrowRight,
  Sparkles,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { PublicChatBot } from './PublicChatBot';

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const features = [
    {
      icon: <Users className="w-6 h-6" />,
      title: "Quản lý theo Team",
      description: "Tổ chức công việc theo teams và workspaces một cách linh hoạt",
      color: "from-blue-400 to-cyan-400"
    },
    {
      icon: <Layers className="w-6 h-6" />,
      title: "Phân cấp rõ ràng",
      description: "Cấu trúc Team → Space → List → Task giúp quản lý dễ dàng",
      color: "from-purple-400 to-pink-400"
    },
    {
      icon: <ListChecks className="w-6 h-6" />,
      title: "Drag & Drop",
      description: "Di chuyển task giữa các trạng thái một cách nhanh chóng",
      color: "from-pink-400 to-rose-400"
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Bình luận & Thảo luận",
      description: "Trao đổi ý kiến trực tiếp trên từng task",
      color: "from-green-400 to-emerald-400"
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Theo dõi tiến độ",
      description: "Quản lý deadline, ước lượng thời gian và thời gian thực tế",
      color: "from-orange-400 to-amber-400"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Bảo mật cao",
      description: "Phân quyền chặt chẽ, dữ liệu được mã hóa an toàn",
      color: "from-indigo-400 to-blue-400"
    }
  ];

  const stats = [
    { number: "99%", label: "Uptime" },
    { number: "5K+", label: "Người dùng" },
    { number: "50K+", label: "Tasks hoàn thành" },
    { number: "24/7", label: "Hỗ trợ" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            {/* Logo/Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              className="inline-block mb-8"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-3xl blur-xl opacity-50"></div>
                <div className="relative w-24 h-24 bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 rounded-3xl flex items-center justify-center shadow-2xl">
                  <CheckCircle2 className="w-12 h-12 text-white" />
                </div>
              </div>
            </motion.div>

            {/* Main Heading */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-gray-900 mb-6 flex items-center justify-center gap-3 flex-wrap">
                <span>Quản lý công việc</span>
                <motion.span
                  animate={{ rotate: [0, 10, -10, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="inline-block"
                >
                  <Sparkles className="w-10 h-10 text-yellow-400" />
                </motion.span>
                <span>thông minh</span>
              </h1>
              <p className="text-gray-600 max-w-2xl mx-auto mb-8">
                Nền tảng quản lý task hiện đại với cấu trúc phân cấp rõ ràng, 
                giúp teams làm việc hiệu quả và đạt được mục tiêu nhanh chóng hơn
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex gap-4 justify-center flex-wrap"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onGetStarted}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 group"
              >
                <span>Bắt đầu ngay</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onGetStarted}
                className="px-8 py-4 bg-white/80 backdrop-blur-sm text-gray-700 rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-200"
              >
                Tìm hiểu thêm
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg border border-white/50"
              >
                <div className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-gray-900 mb-4">Tính năng nổi bật</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Tất cả những gì bạn cần để quản lý công việc hiệu quả
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 hover:shadow-xl transition-all group"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative overflow-hidden bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl shadow-2xl p-12">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
            
            <div className="relative z-10 text-center text-white">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="inline-block mb-6"
              >
                <Zap className="w-16 h-16" />
              </motion.div>
              <h2 className="text-white mb-4">Sẵn sàng bắt đầu?</h2>
              <p className="text-white/90 mb-8 max-w-2xl mx-auto">
                Tham gia cùng hàng ngàn teams đang sử dụng nền tảng của chúng tôi 
                để quản lý công việc hiệu quả hơn mỗi ngày
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onGetStarted}
                className="px-10 py-4 bg-white text-purple-600 rounded-2xl shadow-xl hover:shadow-2xl transition-all inline-flex items-center gap-2 group"
              >
                <span>Tạo tài khoản miễn phí</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-4 border-t border-gray-200/50">
        <div className="max-w-6xl mx-auto text-center text-gray-600">
          <p>&copy; 2025 Task Manager. Made with ❤️ for productive teams.</p>
        </div>
      </footer>

      {/* Public ChatBot for customer support */}
      <PublicChatBot />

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