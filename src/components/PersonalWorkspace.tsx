import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  Trash2,
  Edit2,
  X,
  Check,
  MoreVertical,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface Task {
  id: string;
  name: string;
  description: string;
  status: string | null;
  priority: string | null;
  dueDate: string | null;
  dateCreated: string;
  dateUpdated: string;
}

interface PersonalWorkspaceData {
  spaceId: string;
  spaceName: string;
  defaultListId: string;  // Changed from emailListId
  totalTasks: number;
  completedTasks: number;
  completionPercentage: number;
}

export function PersonalWorkspace() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");
  const [workspaceData, setWorkspaceData] = useState<PersonalWorkspaceData | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [activeTaskMenu, setActiveTaskMenu] = useState<string | null>(null);

  useEffect(() => {
    initializePersonalWorkspace();
  }, []);

  const initializePersonalWorkspace = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");

      console.log("🔍 Fetching personal workspace...");

      // NEW: Single API call to get/create personal workspace
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/personal",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data: PersonalWorkspaceData = await response.json();
        console.log("✅ Personal workspace loaded:", data);
        console.log("🔑 defaultListId value:", data.defaultListId);
        console.log("📋 Full keys in response:", Object.keys(data));

        setWorkspaceData(data);

        // Fetch tasks using defaultListId
        await fetchTasks(data.defaultListId);
      } else {
        console.error("❌ Failed to load personal workspace:", response.status);
        toast.error("Không thể tải không gian cá nhân");
      }
    } catch (error) {
      console.error("❌ Error initializing personal workspace:", error);
      toast.error("Đã xảy ra lỗi khi khởi tạo không gian cá nhân");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTasks = async (listId: string) => {
    try {
      const token = localStorage.getItem("token");
      
      console.log("🔍 Fetching tasks for listId:", listId);
      
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/by-list/${listId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      console.log("📡 Fetch tasks response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Tasks data received:", data);
        console.log("📊 Number of tasks:", data.length);
        setTasks(data);
      } else {
        console.error("❌ Failed to fetch tasks:", response.status);
        const errorText = await response.text();
        console.error("Error details:", errorText);
      }
    } catch (error) {
      console.error("❌ Error fetching tasks:", error);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim() || !workspaceData) return;

    try {
      const token = localStorage.getItem("token");
      
      console.log("➕ Creating new task...");
      console.log("  Task name:", newTaskName.trim());
      console.log("  List ID:", workspaceData.defaultListId);
      
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            listId: workspaceData.defaultListId,
            name: newTaskName.trim(),
            description: "",
            status: "TO DO",
            priority: "MEDIUM",
          }),
        }
      );

      console.log("📡 Create task response status:", response.status);

      if (response.ok) {
        const createdTask = await response.json();
        console.log("✅ Task created successfully:", createdTask);
        
        setNewTaskName("");
        setShowAddTask(false);
        
        console.log("🔄 Refreshing tasks list...");
        await fetchTasks(workspaceData.defaultListId);
        
        toast.success("Đã tạo task mới!");
      } else {
        const errorText = await response.text();
        console.error("❌ Failed to create task:", errorText);
        toast.error("Không thể tạo task");
      }
    } catch (error) {
      console.error("❌ Error creating task:", error);
      toast.error("Không thể tạo task");
    }
  };

  const handleToggleStatus = async (task: Task) => {
    if (!workspaceData) return;

    const newStatus = task.status === "COMPLETE" ? "TO DO" : "COMPLETE";

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${task.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            ...task,
            status: newStatus,
          }),
        }
      );

      if (response.ok) {
        await fetchTasks(workspaceData.defaultListId);
      }
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Không thể cập nhật task");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!workspaceData) return;
    if (!confirm("Bạn có chắc muốn xóa task này?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${taskId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        await fetchTasks(workspaceData.defaultListId);
        toast.success("Đã xóa task!");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error("Không thể xóa task");
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "COMPLETE":
        return "bg-green-100 text-green-700 border-green-200";
      case "IN PROGRESS":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getPriorityColor = (priority: string | null) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-100 text-red-700";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";
      case "LOW":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Đang tải không gian cá nhân...</p>
        </div>
      </div>
    );
  }

  // Use stats from API if available, otherwise calculate from tasks
  const totalTasks = workspaceData?.totalTasks ?? tasks.length;
  const completedTasks = workspaceData?.completedTasks ?? tasks.filter((t) => t.status === "COMPLETE").length;
  const completionRate = workspaceData?.completionPercentage ?? (totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0);

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-8 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-white mb-1">Không gian cá nhân</h1>
              <p className="text-purple-100 text-sm">
                Quản lý công việc cá nhân của bạn
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <p className="text-purple-100 text-xs mb-1">Tổng số task</p>
              <p className="text-white text-2xl">{totalTasks}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <p className="text-purple-100 text-xs mb-1">Hoàn thành</p>
              <p className="text-white text-2xl">{completedTasks}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <p className="text-purple-100 text-xs mb-1">Tiến độ</p>
              <p className="text-white text-2xl">{completionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto">
          {/* Add Task Button */}
          <div className="mb-6">
            {!showAddTask ? (
              <button
                onClick={() => setShowAddTask(true)}
                className="flex items-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all w-full text-gray-500 hover:text-purple-600"
              >
                <Plus className="w-5 h-5" />
                <span>Thêm task mới</span>
              </button>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleAddTask}
                className="bg-white rounded-xl border-2 border-purple-400 p-4 shadow-lg"
              >
                <input
                  type="text"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="Nhập tên task..."
                  autoFocus
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 mb-3"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={!newTaskName.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>Thêm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddTask(false);
                      setNewTaskName("");
                    }}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                  >
                    <X className="w-4 h-4" />
                    <span>Hủy</span>
                  </button>
                </div>
              </motion.form>
            )}
          </div>

          {/* Tasks List */}
          {tasks.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2">Chưa có task nào</h3>
              <p className="text-gray-500 text-sm">
                Tạo task đầu tiên để bắt đầu quản lý công việc cá nhân
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-xl border-2 p-4 hover:shadow-md transition-all group ${
                    task.status === "COMPLETE" ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <button
                      onClick={() => handleToggleStatus(task)}
                      className="mt-1 flex-shrink-0"
                    >
                      {task.status === "COMPLETE" ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400 hover:text-purple-500" />
                      )}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`text-gray-900 mb-1 ${
                          task.status === "COMPLETE" ? "line-through" : ""
                        }`}
                      >
                        {task.name}
                      </h3>
                      {task.description && (
                        <p className="text-sm text-gray-500 mb-2">
                          {task.description}
                        </p>
                      )}

                      {/* Meta info */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-1 rounded-md text-xs border ${getStatusColor(
                            task.status
                          )}`}
                        >
                          {task.status || "TO DO"}
                        </span>
                        {task.priority && (
                          <span
                            className={`px-2 py-1 rounded-md text-xs ${getPriorityColor(
                              task.priority
                            )}`}
                          >
                            {task.priority}
                          </span>
                        )}
                        {task.dueDate && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="relative">
                      <button
                        onClick={() =>
                          setActiveTaskMenu(
                            activeTaskMenu === task.id ? null : task.id
                          )
                        }
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>

                      <AnimatePresence>
                        {activeTaskMenu === task.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -5 }}
                            className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden"
                          >
                            <button
                              onClick={() => {
                                handleDeleteTask(task.id);
                                setActiveTaskMenu(null);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa task</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}