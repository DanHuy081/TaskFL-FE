import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Grid3x3,
  List,
  MoreVertical,
  FolderOpen,
  Users,
  Calendar,
  Hash,
  Sparkles,
  Trash2,
  Edit2,
  Archive,
  Star,
  Folder,
  Target,
  Activity,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import { GoalTracker } from "./GoalTracker";
import { TeamMembersPanel } from "./TeamMembersPanel";
import { ActivityLog } from "./ActivityLog";

interface Space {
  spaceId: string;
  teamId: string;
  name: string;
  description: string;
  color: string;
  dateCreated: string;
}

interface Team {
  teamId: string;
  name: string;
  description: string;
  dateCreated: string;
}

interface SpacesViewProps {
  currentTeam: Team;
  onSpaceClick: (spaceId: string) => void;
  onShowActivityLog?: () => void;
  onTeamLeft?: () => void;
}

export function SpacesView({ currentTeam, onSpaceClick, onShowActivityLog, onTeamLeft }: SpacesViewProps) {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeSpaceMenu, setActiveSpaceMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"goals" | "members" | "activity">("goals");

  useEffect(() => {
    if (currentTeam) {
      fetchSpaces();
    }
  }, [currentTeam]);

  const fetchSpaces = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/my-spaces`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data: Space[] = await response.json();
        // Filter spaces for current team
        const teamSpaces = data.filter((s) => s.teamId === currentTeam.teamId);
        setSpaces(teamSpaces);
      } else {
        toast.error("Không thể tải danh sách Spaces");
      }
    } catch (error) {
      console.error("Error fetching spaces:", error);
      toast.error("Đã xảy ra lỗi khi tải Spaces");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpaceClick = async (spaceId: string) => {
    // Chuyển trực tiếp sang TaskView với spaceId
    // Backend sẽ tự động lấy List "General" hoặc List đầu tiên
    onSpaceClick(spaceId);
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
      "#F43F5E": "from-rose-400 to-rose-600",
    };

    return colorMap[color] || "from-gray-400 to-gray-600";
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"
          ></motion.div>
          <p className="text-gray-600">Đang tải Spaces...</p>
        </div>
      </div>
    );
  }

  const filteredSpaces = spaces.filter((space) =>
    space.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 overflow-hidden">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <FolderOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-gray-900 flex items-center gap-2">
                    {currentTeam.name}
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                  </h1>
                  <p className="text-sm text-gray-600">
                    {spaces.length} Space{spaces.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-md transition-all ${
                    viewMode === "grid"
                      ? "bg-white text-purple-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-md transition-all ${
                    viewMode === "list"
                      ? "bg-white text-purple-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Create Space Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-600/30"
              >
                <Plus className="w-4 h-4" />
                <span>Tạo Space</span>
              </motion.button>
            </div>
          </div>

          {currentTeam.description && (
            <p className="text-gray-600 text-sm">{currentTeam.description}</p>
          )}
        </div>
      </div>

      {/* Spaces Content */}
      <div className="flex-1 overflow-auto p-8">
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Spaces List */}
          <div className="overflow-auto">
            <div className="mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search spaces..."
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">Loading spaces...</p>
              </div>
            ) : filteredSpaces.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
                <Folder className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-gray-900 mb-2">
                  {searchQuery ? "No spaces found" : "No spaces yet"}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  {searchQuery
                    ? "Try a different search term"
                    : "Create your first space to get started"}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Space</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSpaces.map((space) => (
                  <motion.div
                    key={space.spaceId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => onSpaceClick(space.spaceId)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: space.color || "#3B82F6" }}
                        >
                          <Folder className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm text-gray-900 truncate">
                            {space.name}
                          </h3>
                          {space.description && (
                            <p className="text-xs text-gray-500 truncate">
                              {space.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <MoreVertical className="w-5 h-5 text-gray-400" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Tabs Panel (Goals & Team Members) */}
          <div className="overflow-auto">
            {/* Tab Navigation */}
            <div className="bg-white rounded-t-xl border border-gray-200 border-b-0">
              <div className="flex items-center gap-2 p-2">
                <button
                  onClick={() => setActiveTab("goals")}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-all ${
                    activeTab === "goals"
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Target className="w-4 h-4" />
                  <span className="text-sm">Goals</span>
                </button>
                <button
                  onClick={() => setActiveTab("members")}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-all ${
                    activeTab === "members"
                      ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span className="text-sm">Team Members</span>
                </button>
                <button
                  onClick={() => setActiveTab("activity")}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-all ${
                    activeTab === "activity"
                      ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  <span className="text-sm">Activity Log</span>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === "goals" ? (
                <motion.div
                  key="goals"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <GoalTracker teamId={currentTeam.teamId} />
                </motion.div>
              ) : activeTab === "members" ? (
                <motion.div
                  key="members"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <TeamMembersPanel
                    teamId={currentTeam.teamId}
                    currentUserId={localStorage.getItem("userId") || ""}
                    onLeaveTeam={() => {
                      // Redirect back to teams list after leaving
                      if (onTeamLeft) {
                        onTeamLeft();
                      }
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="activity"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-b-xl border border-gray-200 border-t-0 overflow-hidden h-[600px]"
                >
                  <div className="h-full flex flex-col">
                    <ActivityLog 
                      teamId={currentTeam.teamId}
                      onBack={() => setActiveTab("goals")}
                      compact={true}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Create Space Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateSpaceModal
            teamId={currentTeam.teamId}
            onClose={() => setShowCreateModal(false)}
            onSpaceCreated={() => {
              setShowCreateModal(false);
              fetchSpaces();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Create Space Modal Component
interface CreateSpaceModalProps {
  teamId: string;
  onClose: () => void;
  onSpaceCreated: () => void;
}

function CreateSpaceModal({
  teamId,
  onClose,
  onSpaceCreated,
}: CreateSpaceModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState("#EC4899");
  const [isCreating, setIsCreating] = useState(false);

  const colors = [
    "#EF4444", "#F97316", "#F59E0B", "#EAB308",
    "#84CC16", "#22C55E", "#10B981", "#14B8A6",
    "#06B6D4", "#0EA5E9", "#3B82F6", "#6366F1",
    "#8B5CF6", "#A855F7", "#D946EF", "#EC4899",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            teamId,
            name,
            description,
            color: selectedColor,
          }),
        }
      );

      if (response.ok) {
        toast.success("Tạo Space thành công!");
        onSpaceCreated();
      } else {
        toast.error("Không thể tạo Space. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error creating space:", error);
      toast.error("Đã xảy ra lỗi khi tạo Space.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-6">
          <h2 className="text-white">Tạo Space mới</h2>
          <p className="text-purple-100 text-sm mt-1">
            Tạo không gian làm việc cho dự án của bạn
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Tên Space <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Marketing, Development..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Mô tả</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn về Space..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-3">Chọn màu</label>
            <div className="grid grid-cols-8 gap-3">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-10 h-10 rounded-xl transition-all ${
                    selectedColor === color
                      ? "ring-4 ring-offset-2 ring-purple-400 scale-110"
                      : "hover:scale-110"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isCreating || !name.trim()}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-600/30"
            >
              {isCreating ? "Đang tạo..." : "Tạo Space"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}