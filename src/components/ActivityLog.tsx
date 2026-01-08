import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  Trash2,
  Edit,
  Clock,
  User,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

// TypeScript Interface based on Backend API
interface ActivityLogItem {
  id: string;
  action: "CREATE_TASK" | "UPDATE_STATUS" | "UPDATE_INFO" | "DELETE_TASK";
  entityName: string; // e.g., "Task"
  entityId: string;
  description: string;
  dateCreated: string; // ISO Date string
  user: {
    fullName: string;
    avatarUrl?: string;
  };
}

interface ActivityLogProps {
  onBack: () => void;
  teamId?: string;
  compact?: boolean; // 🆕 Compact mode for embedded use in tabs
}

export function ActivityLog({ onBack, teamId, compact }: ActivityLogProps) {
  const [activities, setActivities] = useState<ActivityLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [teamId]);

  const fetchActivities = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const currentTeamId = teamId || localStorage.getItem("currentTeamId");

      if (!currentTeamId) {
        toast.error("Không tìm thấy thông tin team");
        setIsLoading(false);
        return;
      }

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/ActivityLogs/team/${currentTeamId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch activities");
      }

      const data: ActivityLogItem[] = await response.json();

      // 🔥 TEMPORARY: Nếu backend trả về empty, dùng mock data để test UI
      if (data.length === 0) {
        const mockData: ActivityLogItem[] = [
          {
            id: "1",
            action: "CREATE_TASK",
            entityName: "Task",
            entityId: "task-1",
            description: "tạo task mới \"Thiết kế giao diện đăng nhập\"",
            dateCreated: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 phút trước
            user: {
              fullName: "Nguyễn Văn A",
              avatarUrl: undefined,
            },
          },
          {
            id: "2",
            action: "UPDATE_STATUS",
            entityName: "Task",
            entityId: "task-2",
            description: "cập nhật trạng thái task \"Tích hợp API\" từ To Do sang In Progress",
            dateCreated: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 phút trước
            user: {
              fullName: "Trần Thị B",
              avatarUrl: undefined,
            },
          },
          {
            id: "3",
            action: "UPDATE_INFO",
            entityName: "Task",
            entityId: "task-3",
            description: "chỉnh sửa thông tin task \"Viết unit test\"",
            dateCreated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 giờ trước
            user: {
              fullName: "Lê Văn C",
              avatarUrl: undefined,
            },
          },
          {
            id: "4",
            action: "DELETE_TASK",
            entityName: "Task",
            entityId: "task-4",
            description: "xóa task \"Task không cần thiết\"",
            dateCreated: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 ngày trước
            user: {
              fullName: "Phạm Thị D",
              avatarUrl: undefined,
            },
          },
          {
            id: "5",
            action: "CREATE_TASK",
            entityName: "Task",
            entityId: "task-5",
            description: "tạo task mới \"Review code pull request\"",
            dateCreated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 ngày trước
            user: {
              fullName: "Hoàng Văn E",
              avatarUrl: undefined,
            },
          },
        ];
        setActivities(mockData);
        toast.info("Đang hiển thị dữ liệu mẫu (backend chưa có ActivityLog)");
      } else {
        setActivities(data);
      }
    } catch (error) {
      console.error("❌ [ACTIVITY LOG] Error fetching activities:", error);
      toast.error("Không thể tải lịch sử hoạt động");
      setActivities([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Get relative time (e.g., "5 minutes ago")
  const getRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Vừa xong";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  // Get icon and color based on action type
  const getActionStyle = (
    action: ActivityLogItem["action"]
  ): {
    icon: JSX.Element;
    bgColor: string;
    borderColor: string;
    iconColor: string;
  } => {
    switch (action) {
      case "CREATE_TASK":
        return {
          icon: <Plus className="w-4 h-4" />,
          bgColor: "bg-green-100",
          borderColor: "border-green-300",
          iconColor: "text-green-600",
        };
      case "UPDATE_STATUS":
        return {
          icon: <RefreshCw className="w-4 h-4" />,
          bgColor: "bg-blue-100",
          borderColor: "border-blue-300",
          iconColor: "text-blue-600",
        };
      case "UPDATE_INFO":
        return {
          icon: <Edit className="w-4 h-4" />,
          bgColor: "bg-purple-100",
          borderColor: "border-purple-300",
          iconColor: "text-purple-600",
        };
      case "DELETE_TASK":
        return {
          icon: <Trash2 className="w-4 h-4" />,
          bgColor: "bg-red-100",
          borderColor: "border-red-300",
          iconColor: "text-red-600",
        };
      default:
        return {
          icon: <RefreshCw className="w-4 h-4" />,
          bgColor: "bg-gray-100",
          borderColor: "border-gray-300",
          iconColor: "text-gray-600",
        };
    }
  };

  // Skeleton Loader
  const SkeletonLoader = () => (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex gap-4 animate-pulse">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );

  // Empty State
  const EmptyState = () => (
    <div className="text-center py-20">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Clock className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="text-gray-900 text-lg mb-2">Chưa có hoạt động nào</h3>
      <p className="text-gray-500 text-sm">
        Lịch sử hoạt động của team sẽ hiển thị ở đây
      </p>
    </div>
  );

  // Compact mode for embedded use
  if (compact) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden h-full">
        {/* Compact Header */}
        <div className="px-4 py-3 border-b border-gray-200 bg-white flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {activities.length} hoạt động
          </p>
          <button
            onClick={fetchActivities}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`}
            />
            <span className="text-xs">Làm mới</span>
          </button>
        </div>

        {/* Compact Content */}
        <div className="flex-1 overflow-auto p-4">
          {isLoading ? (
            <SkeletonLoader />
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="w-6 h-6 text-gray-400" />
              </div>
              <h3 className="text-gray-900 text-sm mb-1">Chưa có hoạt động</h3>
              <p className="text-gray-500 text-xs">
                Lịch sử hoạt động sẽ hiển thị ở đây
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.slice(0, 10).map((activity, index) => {
                const style = getActionStyle(activity.action);
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="flex gap-3 pb-4 border-b border-gray-100 last:border-b-0 last:pb-0"
                  >
                    {/* Avatar + Icon */}
                    <div className="relative flex-shrink-0">
                      {activity.user.avatarUrl ? (
                        <img
                          src={activity.user.avatarUrl}
                          alt={activity.user.fullName}
                          className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center border-2 border-white shadow-sm">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      )}

                      {/* Action Icon Badge */}
                      <div
                        className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 ${style.bgColor} ${style.borderColor} ${style.iconColor} rounded-full border-2 border-white flex items-center justify-center shadow-sm`}
                      >
                        <div className="scale-75">{style.icon}</div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">
                        <span className="font-semibold">
                          {activity.user.fullName}
                        </span>{" "}
                        <span className="text-gray-600">
                          {activity.description}
                        </span>
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {getRelativeTime(activity.dateCreated)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 overflow-hidden">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-sm px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors group"
              title="Quay lại"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-gray-900" />
            </button>
            <div>
              <h1 className="text-gray-900 text-2xl font-bold">
                Nhật ký hoạt động
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Theo dõi tất cả hoạt động của team
              </p>
            </div>
          </div>

          <button
            onClick={fetchActivities}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
            />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6">
            {isLoading ? (
              <SkeletonLoader />
            ) : activities.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-6">
                {activities.map((activity, index) => {
                  const style = getActionStyle(activity.action);
                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex gap-4 pb-6 border-b border-gray-100 last:border-b-0 last:pb-0"
                    >
                      {/* Avatar + Icon */}
                      <div className="relative flex-shrink-0">
                        {/* User Avatar */}
                        {activity.user.avatarUrl ? (
                          <img
                            src={activity.user.avatarUrl}
                            alt={activity.user.fullName}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center border-2 border-white shadow-sm">
                            <User className="w-5 h-5 text-white" />
                          </div>
                        )}

                        {/* Action Icon Badge */}
                        <div
                          className={`absolute -bottom-1 -right-1 w-6 h-6 ${style.bgColor} ${style.borderColor} ${style.iconColor} rounded-full border-2 border-white flex items-center justify-center shadow-sm`}
                        >
                          {style.icon}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-gray-900">
                              <span className="font-semibold">
                                {activity.user.fullName}
                              </span>{" "}
                              <span className="text-gray-600">
                                {activity.description}
                              </span>
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Clock className="w-3 h-3 text-gray-400" />
                              <span className="text-sm text-gray-500">
                                {getRelativeTime(activity.dateCreated)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Entity Info (Optional) */}
                        {activity.entityName && (
                          <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-gray-50 rounded-md text-xs text-gray-600">
                            <span className="font-medium">
                              {activity.entityName}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activity Stats */}
          {!isLoading && activities.length > 0 && (
            <div className="mt-6 grid grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 border border-gray-200/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Plus className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {
                        activities.filter((a) => a.action === "CREATE_TASK")
                          .length
                      }
                    </p>
                    <p className="text-xs text-gray-600">Tạo mới</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-gray-200/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <RefreshCw className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {
                        activities.filter((a) => a.action === "UPDATE_STATUS")
                          .length
                      }
                    </p>
                    <p className="text-xs text-gray-600">Cập nhật</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-gray-200/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Edit className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {
                        activities.filter((a) => a.action === "UPDATE_INFO")
                          .length
                      }
                    </p>
                    <p className="text-xs text-gray-600">Chỉnh sửa</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-gray-200/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {
                        activities.filter((a) => a.action === "DELETE_TASK")
                          .length
                      }
                    </p>
                    <p className="text-xs text-gray-600">Xóa</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}