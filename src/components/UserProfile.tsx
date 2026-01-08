import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  Mail,
  Lock,
  Bell,
  Palette,
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  Award,
  Upload,
  Camera,
  Edit2,
  Save,
  X,
  Eye,
  EyeOff,
  Settings,
  Shield,
  Globe,
  Moon,
  Sun,
  ChevronRight,
  LogOut,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface UserStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  teamsCount: number;
  memberSince: string;
}

interface UserProfileProps {
  onBack?: () => void;
}

export function UserProfile({ onBack }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // User Info States
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [role, setRole] = useState("user");
  const [memberSince, setMemberSince] = useState("");

  // Password States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Settings States
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [taskReminders, setTaskReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("vi");

  // Stats
  const [stats, setStats] = useState<UserStats>({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    teamsCount: 0,
    memberSince: "",
  });

  useEffect(() => {
    fetchUserProfile();
    fetchUserStats();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      // Mock data for now - replace with actual API call
      setFullname(localStorage.getItem("userName") || "");
      setUsername(localStorage.getItem("userName") || "");
      setEmail("user@example.com");
      setBio("Passionate about productivity and teamwork");
      setRole(localStorage.getItem("userRole") || "user");
      setMemberSince(new Date().toISOString());

      // TODO: Replace with actual API call
      // const response = await fetch(
      //   `https://draconially-tintometric-stevie.ngrok-free.dev/api/Users/${userId}`,
      //   {
      //     headers: {
      //       Authorization: `Bearer ${token}`,
      //       "ngrok-skip-browser-warning": "true",
      //     },
      //   }
      // );
      // if (response.ok) {
      //   const data = await response.json();
      //   setFullname(data.fullname);
      //   setUsername(data.username);
      //   setEmail(data.email);
      //   ...
      // }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      toast.error("Không thể tải thông tin người dùng");
    }
  };

  const fetchUserStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      // Mock stats - replace with actual API calls
      setStats({
        totalTasks: 48,
        completedTasks: 32,
        inProgressTasks: 16,
        teamsCount: 3,
        memberSince: "3 tháng trước",
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      // TODO: Implement actual API call
      // const response = await fetch(
      //   `https://draconially-tintometric-stevie.ngrok-free.dev/api/Users/${userId}`,
      //   {
      //     method: "PUT",
      //     headers: {
      //       Authorization: `Bearer ${token}`,
      //       "Content-Type": "application/json",
      //       "ngrok-skip-browser-warning": "true",
      //     },
      //     body: JSON.stringify({
      //       fullname,
      //       username,
      //       email,
      //       bio,
      //     }),
      //   }
      // );

      // if (response.ok) {
      //   toast.success("Cập nhật thông tin thành công!");
      //   setIsEditing(false);
      // }

      // Mock success
      localStorage.setItem("userName", fullname);
      toast.success("Cập nhật thông tin thành công!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Không thể cập nhật thông tin");
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu mới không khớp!");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }
    
    if (!currentPassword) {
      toast.error("Vui lòng nhập mật khẩu hiện tại!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      
      console.log("🔑 [CHANGE PASSWORD] Sending request...");
      
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/auth/change-password`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );

      if (response.ok) {
        console.log("✅ [CHANGE PASSWORD] Success!");
        toast.success("Đổi mật khẩu thành công!", {
          description: "Mật khẩu của bạn đã được cập nhật"
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
      } else {
        const errorText = await response.text();
        console.error("❌ [CHANGE PASSWORD] Failed:", response.status, errorText);
        
        // Parse error message
        if (response.status === 400) {
          toast.error("Mật khẩu hiện tại không đúng!");
        } else if (response.status === 401) {
          toast.error("Phiên đăng nhập đã hết hạn!");
        } else {
          toast.error(errorText || "Không thể đổi mật khẩu");
        }
      }
    } catch (error) {
      console.error("❌ [CHANGE PASSWORD] Exception:", error);
      toast.error("Không thể kết nối đến server");
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh!");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước ảnh không được vượt quá 5MB!");
      return;
    }

    setIsUploading(true);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatar(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // TODO: Upload to server
      // const formData = new FormData();
      // formData.append("avatar", file);
      // const response = await fetch(
      //   `https://draconially-tintometric-stevie.ngrok-free.dev/api/Users/${userId}/avatar`,
      //   {
      //     method: "POST",
      //     headers: {
      //       Authorization: `Bearer ${token}`,
      //     },
      //     body: formData,
      //   }
      // );

      toast.success("Cập nhật ảnh đại diện thành công!");
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast.error("Không thể tải ảnh lên");
    } finally {
      setIsUploading(false);
    }
  };

  const getInitials = () => {
    if (fullname) {
      return fullname
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return "U";
  };

  const tabs = [
    { id: "profile", label: "Thông tin", icon: User },
    { id: "security", label: "Bảo mật", icon: Shield },
    { id: "preferences", label: "Cài đặt", icon: Settings },
    { id: "activity", label: "Hoạt động", icon: Activity },
  ];

  return (
    <div className="flex-1 overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-all group"
                  title="Quay lại"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
                </button>
              )}
              <div>
                <h1 className="text-gray-900">Hồ sơ cá nhân</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Quản lý thông tin và cài đặt tài khoản
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="h-[calc(100vh-5rem)] overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Sidebar */}
            <div className="col-span-3">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 p-4 sticky top-6">
                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          activeTab === tab.id
                            ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-sm font-medium">{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-span-9">
              <AnimatePresence mode="wait">
                {activeTab === "profile" && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Profile Card */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-6">
                      {/* Cover */}
                      <div className="h-32 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400" />

                      {/* Avatar & Info */}
                      <div className="px-8 pb-8">
                        <div className="flex items-end justify-between -mt-16 mb-6">
                          <div className="relative">
                            {avatar ? (
                              <img
                                src={avatar}
                                alt="Avatar"
                                className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl object-cover"
                              />
                            ) : (
                              <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                                <span className="text-white text-4xl font-bold">
                                  {getInitials()}
                                </span>
                              </div>
                            )}
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isUploading}
                              className="absolute bottom-0 right-0 p-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                            >
                              {isUploading ? (
                                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Camera className="w-5 h-5 text-gray-700" />
                              )}
                            </button>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleAvatarUpload}
                              className="hidden"
                            />
                          </div>

                          <button
                            onClick={() =>
                              isEditing ? handleSaveProfile() : setIsEditing(true)
                            }
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl ${
                              isEditing
                                ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                                : "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                            }`}
                          >
                            {isEditing ? (
                              <>
                                <Save className="w-5 h-5" />
                                <span>Lưu thay đổi</span>
                              </>
                            ) : (
                              <>
                                <Edit2 className="w-5 h-5" />
                                <span>Chỉnh sửa</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Form */}
                        <div className="space-y-6">
                          <div className="grid grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Họ và tên
                              </label>
                              <input
                                type="text"
                                value={fullname}
                                onChange={(e) => setFullname(e.target.value)}
                                disabled={!isEditing}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                placeholder="Nhập họ và tên"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Username
                              </label>
                              <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                disabled={!isEditing}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                placeholder="Nhập username"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Email
                            </label>
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              disabled={!isEditing}
                              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                              placeholder="Nhập email"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Bio
                            </label>
                            <textarea
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              disabled={!isEditing}
                              rows={3}
                              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed resize-none"
                              placeholder="Viết vài dòng về bạn..."
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Vai trò
                              </label>
                              <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl">
                                <span className="text-gray-900 capitalize">
                                  {role}
                                </span>
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thành viên từ
                              </label>
                              <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl">
                                <span className="text-gray-900">
                                  {stats.memberSince}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-4 gap-4">
                      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-2">
                          <CheckCircle2 className="w-8 h-8 text-green-500" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {stats.completedTasks}
                        </div>
                        <div className="text-sm text-gray-600">Hoàn thành</div>
                      </div>

                      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-2">
                          <Clock className="w-8 h-8 text-blue-500" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {stats.inProgressTasks}
                        </div>
                        <div className="text-sm text-gray-600">Đang làm</div>
                      </div>

                      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-2">
                          <Award className="w-8 h-8 text-purple-500" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {stats.totalTasks}
                        </div>
                        <div className="text-sm text-gray-600">Tổng task</div>
                      </div>

                      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-2">
                          <User className="w-8 h-8 text-pink-500" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {stats.teamsCount}
                        </div>
                        <div className="text-sm text-gray-600">Teams</div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "security" && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 p-8"
                  >
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-2">
                        Đổi mật khẩu
                      </h2>
                      <p className="text-sm text-gray-600">
                        Cập nhật mật khẩu của bạn để bảo mật tài khoản
                      </p>
                    </div>

                    <div className="space-y-6 max-w-md">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Mật khẩu hiện tại
                        </label>
                        <div className="relative">
                          <input
                            type={showCurrentPassword ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-4 py-3 pr-12 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="Nhập mật khẩu hiện tại"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword(!showCurrentPassword)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
                          >
                            {showCurrentPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Mật khẩu mới
                        </label>
                        <div className="relative">
                          <input
                            type={showNewPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-4 py-3 pr-12 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="Nhập mật khẩu mới"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
                          >
                            {showNewPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Xác nhận mật khẩu mới
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-4 py-3 pr-12 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="Nhập lại mật khẩu mới"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={handleChangePassword}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all"
                      >
                        <Lock className="w-5 h-5" />
                        <span>Đổi mật khẩu</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {activeTab === "preferences" && (
                  <motion.div
                    key="preferences"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Notifications */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 p-8">
                      <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                          Thông báo
                        </h2>
                        <p className="text-sm text-gray-600">
                          Quản lý cách bạn nhận thông báo
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Mail className="w-5 h-5 text-blue-500" />
                            <div>
                              <div className="font-medium text-gray-900">
                                Email notifications
                              </div>
                              <div className="text-sm text-gray-600">
                                Nhận thông báo qua email
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setEmailNotifications(!emailNotifications)
                            }
                            className={`relative w-12 h-6 rounded-full transition-colors ${
                              emailNotifications ? "bg-blue-500" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                                emailNotifications ? "translate-x-6" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Bell className="w-5 h-5 text-purple-500" />
                            <div>
                              <div className="font-medium text-gray-900">
                                Push notifications
                              </div>
                              <div className="text-sm text-gray-600">
                                Nhận thông báo trên trình duyệt
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setPushNotifications(!pushNotifications)
                            }
                            className={`relative w-12 h-6 rounded-full transition-colors ${
                              pushNotifications ? "bg-purple-500" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                                pushNotifications ? "translate-x-6" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-pink-500" />
                            <div>
                              <div className="font-medium text-gray-900">
                                Task reminders
                              </div>
                              <div className="text-sm text-gray-600">
                                Nhắc nhở về deadline task
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => setTaskReminders(!taskReminders)}
                            className={`relative w-12 h-6 rounded-full transition-colors ${
                              taskReminders ? "bg-pink-500" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                                taskReminders ? "translate-x-6" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-green-500" />
                            <div>
                              <div className="font-medium text-gray-900">
                                Weekly digest
                              </div>
                              <div className="text-sm text-gray-600">
                                Tổng kết hàng tuần qua email
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => setWeeklyDigest(!weeklyDigest)}
                            className={`relative w-12 h-6 rounded-full transition-colors ${
                              weeklyDigest ? "bg-green-500" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                                weeklyDigest ? "translate-x-6" : ""
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Appearance */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 p-8">
                      <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                          Giao diện
                        </h2>
                        <p className="text-sm text-gray-600">
                          Tùy chỉnh giao diện ứng dụng
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            {darkMode ? (
                              <Moon className="w-5 h-5 text-indigo-500" />
                            ) : (
                              <Sun className="w-5 h-5 text-yellow-500" />
                            )}
                            <div>
                              <div className="font-medium text-gray-900">
                                Dark mode
                              </div>
                              <div className="text-sm text-gray-600">
                                Chế độ tối (Coming soon)
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setDarkMode(!darkMode);
                              toast.info("Tính năng đang phát triển");
                            }}
                            className={`relative w-12 h-6 rounded-full transition-colors ${
                              darkMode ? "bg-indigo-500" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                                darkMode ? "translate-x-6" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ngôn ngữ
                          </label>
                          <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          >
                            <option value="vi">Tiếng Việt</option>
                            <option value="en">English</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "activity" && (
                  <motion.div
                    key="activity"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 p-8"
                  >
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-2">
                        Hoạt động gần đây
                      </h2>
                      <p className="text-sm text-gray-600">
                        Lịch sử hoạt động của bạn
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* Mock activity items */}
                      {[
                        {
                          icon: CheckCircle2,
                          color: "text-green-500",
                          bg: "bg-green-50",
                          text: "Hoàn thành task 'Update UI Design'",
                          time: "2 giờ trước",
                        },
                        {
                          icon: Edit2,
                          color: "text-blue-500",
                          bg: "bg-blue-50",
                          text: "Cập nhật thông tin profile",
                          time: "5 giờ trước",
                        },
                        {
                          icon: User,
                          color: "text-purple-500",
                          bg: "bg-purple-50",
                          text: "Tham gia team 'Marketing'",
                          time: "1 ngày trước",
                        },
                        {
                          icon: CheckCircle2,
                          color: "text-green-500",
                          bg: "bg-green-50",
                          text: "Hoàn thành task 'Write documentation'",
                          time: "2 ngày trước",
                        },
                        {
                          icon: Calendar,
                          color: "text-pink-500",
                          bg: "bg-pink-50",
                          text: "Tạo task mới 'Team meeting'",
                          time: "3 ngày trước",
                        },
                      ].map((activity, index) => {
                        const Icon = activity.icon;
                        return (
                          <div
                            key={index}
                            className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                          >
                            <div
                              className={`p-2 ${activity.bg} rounded-lg flex-shrink-0`}
                            >
                              <Icon className={`w-5 h-5 ${activity.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-gray-900">{activity.text}</p>
                              <p className="text-sm text-gray-500 mt-1">
                                {activity.time}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}