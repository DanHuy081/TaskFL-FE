import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Grid3x3,
  List as ListIconLucide,
  MoreVertical,
  FileText,
  Hash,
  Sparkles,
  Trash2,
  Edit2,
  Star,
  X,
  Check,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface List {
  listId: string;
  spaceId: string;
  teamId: string;
  name: string;
  description?: string;
  color: string;
  dateCreated: string;
  isHidden?: boolean;
}

interface Space {
  spaceId: string;
  teamId: string;
  name: string;
  description?: string;
  color: string;
  dateCreated: string;
}

interface ListViewProps {
  spaceId: string;
  onListClick: (listId: string) => void;
  onBack?: () => void;
}

export function ListView({ spaceId, onListClick, onBack }: ListViewProps) {
  const [lists, setLists] = useState<List[]>([]);
  const [spaceInfo, setSpaceInfo] = useState<Space | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeListMenu, setActiveListMenu] = useState<string | null>(null);

  // Create list form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState("#3B82F6");
  const [selectedStatus, setSelectedStatus] = useState("ACTIVE");
  const [selectedPriority, setSelectedPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const colors = [
    "#EF4444", "#F97316", "#F59E0B", "#EAB308",
    "#84CC16", "#22C55E", "#10B981", "#14B8A6",
    "#06B6D4", "#0EA5E9", "#3B82F6", "#6366F1",
    "#8B5CF6", "#A855F7", "#D946EF", "#EC4899",
  ];

  useEffect(() => {
    fetchSpaceInfo();
    fetchLists();
  }, [spaceId]);

  const fetchSpaceInfo = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/${spaceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSpaceInfo(data);
      }
    } catch (error) {
      console.error("Error fetching space info:", error);
    }
  };

  const fetchLists = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      console.log("📋 Fetching Lists for spaceId:", spaceId);
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Lists/space/${spaceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data: List[] = await response.json();
        // Lọc bỏ Lists ẩn (General)
        const visibleLists = data.filter((list) => !list.isHidden);
        setLists(visibleLists);
      } else {
        toast.error("Không thể tải danh sách Lists");
      }
    } catch (error) {
      console.error("Error fetching lists:", error);
      toast.error("Đã xảy ra lỗi khi tải Lists");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Vui lòng nhập tên List");
      return;
    }

    setIsCreating(true);
    try {
      const token = localStorage.getItem("token");
      
      // Prepare request body theo schema mới
      const requestBody: any = {
        spaceId: spaceId,
        name: name.trim(),
        status: selectedStatus,
        priority: selectedPriority,
      };

      // Optional fields
      if (dueDate) {
        requestBody.dueDate = new Date(dueDate).toISOString();
      }

      console.log("Creating list with payload:", requestBody);

      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Lists",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (response.ok) {
        toast.success("Tạo List thành công!");
        setShowCreateModal(false);
        setName("");
        setDescription("");
        setSelectedColor("#3B82F6");
        setSelectedStatus("ACTIVE");
        setSelectedPriority("MEDIUM");
        setDueDate("");
        fetchLists();
      } else {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        toast.error("Không thể tạo List");
      }
    } catch (error) {
      console.error("Error creating list:", error);
      toast.error("Đã xảy ra lỗi");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteList = async (listId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa List này?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Lists/${listId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        toast.success("Xóa List thành công!");
        fetchLists();
      } else {
        toast.error("Không thể xóa List");
      }
    } catch (error) {
      console.error("Error deleting list:", error);
      toast.error("Đã xảy ra lỗi");
    }
  };

  const getGradientForColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      "#EF4444": "from-red-400 to-red-600",
      "#F97316": "from-orange-400 to-orange-600",
      "#F59E0B": "from-amber-400 to-amber-600",
      "#EAB308": "from-yellow-400 to-yellow-600",
      "#84CC16": "from-lime-400 to-lime-600",
      "#22C55E": "from-green-400 to-green-600",
      "#10B981": "from-emerald-400 to-emerald-600",
      "#14B8A6": "from-teal-400 to-teal-600",
      "#06B6D4": "from-cyan-400 to-cyan-600",
      "#0EA5E9": "from-sky-400 to-sky-600",
      "#3B82F6": "from-blue-400 to-blue-600",
      "#6366F1": "from-indigo-400 to-indigo-600",
      "#8B5CF6": "from-violet-400 to-violet-600",
      "#A855F7": "from-purple-400 to-purple-600",
      "#D946EF": "from-fuchsia-400 to-fuchsia-600",
      "#EC4899": "from-pink-400 to-pink-600",
    };
    return colorMap[color] || "from-blue-400 to-blue-600";
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              {/* Back Button */}
              {onBack && (
                <button
                  onClick={onBack}
                  className="p-3 hover:bg-gray-100 rounded-xl transition-all group"
                  title="Quay lại Spaces"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
                </button>
              )}
              
              {spaceInfo && (
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getGradientForColor(
                    spaceInfo.color
                  )} flex items-center justify-center shadow-lg`}
                >
                  <FileText className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h1 className="text-gray-900 flex items-center gap-2">
                  {spaceInfo?.name || "Lists"}
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  {spaceInfo?.description || "Quản lý các Lists của Space"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              <Plus className="w-5 h-5" />
              <span>Tạo List mới</span>
            </button>
          </div>

          {/* View Switcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-blue-100 text-blue-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "list"
                  ? "bg-blue-100 text-blue-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <ListIconLucide className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Lists Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"
              />
            </div>
          ) : lists.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="w-12 h-12 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Chưa có List nào</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Tạo List đầu tiên để bắt đầu quản lý công việc của bạn
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                <span>Tạo List đầu tiên</span>
              </button>
            </motion.div>
          ) : viewMode === "grid" ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {lists.map((list, index) => (
                <motion.div
                  key={list.listId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group relative"
                >
                  <div
                    onClick={() => onListClick(list.listId)}
                    className="bg-white rounded-2xl p-6 shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer border border-gray-100 overflow-hidden"
                  >
                    {/* Gradient Background */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${getGradientForColor(
                        list.color
                      )} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                    />

                    {/* Content */}
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getGradientForColor(
                            list.color
                          )} flex items-center justify-center shadow-lg`}
                        >
                          <Hash className="w-6 h-6 text-white" />
                        </div>

                        {/* Menu */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveListMenu(
                                activeListMenu === list.listId ? null : list.listId
                              );
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>

                          <AnimatePresence>
                            {activeListMenu === list.listId && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveListMenu(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                  <Edit2 className="w-4 h-4" />
                                  <span>Rename</span>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteList(list.listId);
                                    setActiveListMenu(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span>Delete</span>
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      <h3 className="text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {list.name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                        {list.description || "Không có mô tả"}
                      </p>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>
                          {new Date(list.dateCreated).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              {lists.map((list, index) => (
                <motion.div
                  key={list.listId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onListClick(list.listId)}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 cursor-pointer group transition-all"
                >
                  <div
                    className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getGradientForColor(
                      list.color
                    )} flex items-center justify-center flex-shrink-0 shadow-md`}
                  >
                    <Hash className="w-5 h-5 text-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                      {list.name}
                    </h3>
                    <p className="text-sm text-gray-600 truncate">
                      {list.description || "Không có mô tả"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                      {new Date(list.dateCreated).toLocaleDateString("vi-VN")}
                    </span>

                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveListMenu(
                            activeListMenu === list.listId ? null : list.listId
                          );
                        }}
                        className="p-2 hover:bg-gray-200 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-600" />
                      </button>

                      <AnimatePresence>
                        {activeListMenu === list.listId && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden"
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveListMenu(null);
                              }}
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Edit2 className="w-4 h-4" />
                              <span>Rename</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteList(list.listId);
                                setActiveListMenu(null);
                              }}
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Delete</span>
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

      {/* Create List Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <Hash className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl">Tạo List mới</h2>
                      <p className="text-sm text-blue-100 mt-1">
                        Thêm List vào Space
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleCreateList} className="p-6 space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    Tên List <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Backlog, In Progress..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                {/* Status & Priority */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="ARCHIVED">Archived</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      Priority
                    </label>
                    <select
                      value={selectedPriority}
                      onChange={(e) => setSelectedPriority(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={isCreating}
                    className="flex-1 px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || !name.trim()}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreating ? "Đang tạo..." : "Tạo List"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}