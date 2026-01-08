import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  Calendar,
  User,
  FolderOpen,
  ListChecks,
  TrendingUp,
  AlertCircle,
  Crown,
  RefreshCw,
  X,
  Activity,
  Target,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

// TypeScript Interfaces
interface Team {
  teamId: string;
  name: string;
  description: string;
  ownerId: string;
  ownerName?: string;
  dateCreated: string;
  isActive: boolean;
  isPersonalTeam?: boolean;
  memberCount?: number;
  spaceCount?: number;
  taskCount?: number;
}

interface TeamStatistics {
  totalMembers: number;
  totalSpaces: number;
  totalLists: number;
  totalTasks: number;
  completedTasks: number;
  activitiesCount: number;
  goalsCount: number;
}

export function TeamManagement() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(
    null,
  );
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [teamStats, setTeamStats] =
    useState<TeamStatistics | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState<
    string | null
  >(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data: Team[] = await response.json();
        setTeams(data);
        console.log("✅ [ADMIN] Fetched teams:", data);
      } else {
        toast.error("Không thể tải danh sách teams");
      }
    } catch (error) {
      console.error("❌ Error fetching teams:", error);
      toast.error("Đã xảy ra lỗi khi tải teams");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTeamStatistics = async (teamId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams/${teamId}/statistics`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setTeamStats(data);
      }
    } catch (error) {
      console.error("Error fetching team statistics:", error);
    }
  };

  const handleViewDetails = async (team: Team) => {
    setSelectedTeam(team);
    setShowDetailModal(true);
    setTeamStats(null);
    await fetchTeamStatistics(team.teamId);
  };

  const handleToggleStatus = async (team: Team) => {
    const action = team.isActive ? "suspend" : "activate";
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams/${team.teamId}/${action}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        toast.success(
          `Team "${team.name}" đã được ${action === "suspend" ? "tạm ngưng" : "kích hoạt"}`,
        );
        fetchTeams();
      } else {
        toast.error("Không thể cập nhật trạng thái team");
      }
    } catch (error) {
      console.error("Error toggling team status:", error);
      toast.error("Đã xảy ra lỗi");
    }
  };

  const handleDeleteTeam = async (team: Team) => {
    if (
      !confirm(
        `Bạn có chắc chắn muốn XÓA team "${team.name}"? Hành động này không thể hoàn tác!`,
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams/${team.teamId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        toast.success(`Team "${team.name}" đã được xóa`);
        fetchTeams();
      } else {
        toast.error("Không thể xóa team");
      }
    } catch (error) {
      console.error("Error deleting team:", error);
      toast.error("Đã xảy ra lỗi khi xóa team");
    }
  };

  // Calculate statistics
  const stats = {
    total: teams.length,
    active: teams.filter((t) => t.isActive).length,
    suspended: teams.filter((t) => !t.isActive).length,
    personal: teams.filter((t) => t.isPersonalTeam).length,
  };

  // Filter teams
  const filteredTeams = teams.filter((team) => {
    const matchesSearch =
      team.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      (team.ownerName?.toLowerCase() || "").includes(
        searchQuery.toLowerCase(),
      );

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "active" && team.isActive) ||
      (filterStatus === "suspended" && !team.isActive) ||
      (filterStatus === "personal" && team.isPersonalTeam);

    return matchesSearch && matchesFilter;
  });

  // Loading skeleton
  const SkeletonLoader = () => (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-200 rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              <div className="h-3 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 overflow-hidden">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">
                  Team Management
                </h1>
                <p className="text-sm text-gray-600">
                  Quản lý tất cả teams trong hệ thống
                </p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={fetchTeams}
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              />
              <span>Làm mới</span>
            </motion.button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard
              icon={Users}
              label="Tổng Teams"
              value={stats.total}
              color="blue"
            />
            <StatCard
              icon={CheckCircle}
              label="Đang hoạt động"
              value={stats.active}
              color="green"
            />
            <StatCard
              icon={Ban}
              label="Tạm ngưng"
              value={stats.suspended}
              color="red"
            />
            <StatCard
              icon={Crown}
              label="Personal Teams"
              value={stats.personal}
              color="purple"
            />
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="px-8 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tên team hoặc owner..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="suspended">Tạm ngưng</option>
              <option value="personal">Personal Teams</option>
            </select>
          </div>
        </div>
      </div>

      {/* Teams Table */}
      <div className="flex-1 overflow-auto p-8">
        {isLoading ? (
          <SkeletonLoader />
        ) : filteredTeams.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2">
                Không tìm thấy team nào
              </h3>
              <p className="text-sm text-gray-600">
                {searchQuery
                  ? "Thử tìm kiếm với từ khóa khác"
                  : "Chưa có team nào trong hệ thống"}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                    Team
                  </th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                    Owner
                  </th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                    Statistics
                  </th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-right text-xs text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredTeams.map((team) => (
                  <motion.tr
                    key={team.teamId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {/* Team Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-400 rounded-lg flex items-center justify-center">
                          {team.isPersonalTeam ? (
                            <Crown className="w-5 h-5 text-white" />
                          ) : (
                            <Users className="w-5 h-5 text-white" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-gray-900">
                            {team.name}
                          </p>
                          {team.description && (
                            <p className="text-xs text-gray-500 truncate max-w-xs">
                              {team.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Owner */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {team.ownerName || "Unknown"}
                        </span>
                      </div>
                    </td>

                    {/* Statistics */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span>{team.memberCount || 0}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FolderOpen className="w-3 h-3" />
                          <span>{team.spaceCount || 0}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <ListChecks className="w-3 h-3" />
                          <span>{team.taskCount || 0}</span>
                        </div>
                      </div>
                    </td>

                    {/* Created Date */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(
                          team.dateCreated,
                        ).toLocaleDateString("vi-VN")}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      {team.isActive ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs">
                          <CheckCircle className="w-3 h-3" />
                          Hoạt động
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs">
                          <Ban className="w-3 h-3" />
                          Tạm ngưng
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActionMenuOpen(
                              actionMenuOpen === team.teamId
                                ? null
                                : team.teamId,
                            )
                          }
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-4 h-4 text-gray-600" />
                        </button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                          {actionMenuOpen === team.teamId && (
                            <motion.div
                              initial={{
                                opacity: 0,
                                scale: 0.95,
                                y: -10,
                              }}
                              animate={{
                                opacity: 1,
                                scale: 1,
                                y: 0,
                              }}
                              exit={{
                                opacity: 0,
                                scale: 0.95,
                                y: -10,
                              }}
                              className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
                            >
                              <button
                                onClick={() => {
                                  handleViewDetails(team);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <Eye className="w-4 h-4" />
                                Xem chi tiết
                              </button>
                              <button
                                onClick={() => {
                                  handleToggleStatus(team);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                {team.isActive ? (
                                  <>
                                    <Ban className="w-4 h-4" />
                                    Tạm ngưng
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4" />
                                    Kích hoạt
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => {
                                  handleDeleteTeam(team);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                Xóa team
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Team Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedTeam && (
          <TeamDetailModal
            team={selectedTeam}
            statistics={teamStats}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedTeam(null);
              setTeamStats(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Stat Card Component
interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: "blue" | "green" | "red" | "purple";
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: StatCardProps) {
  const colorClasses = {
    blue: "from-blue-400 to-blue-600 text-blue-600",
    green: "from-green-400 to-green-600 text-green-600",
    red: "from-red-400 to-red-600 text-red-600",
    purple: "from-purple-400 to-purple-600 text-purple-600",
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm"
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className={`w-12 h-12 bg-gradient-to-br ${colorClasses[color].split(" ")[0]} ${colorClasses[color].split(" ")[1]} rounded-xl flex items-center justify-center shadow-lg`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <p
        className={`text-3xl mb-1 ${colorClasses[color].split(" ")[2]}`}
      >
        {value.toLocaleString()}
      </p>
      <p className="text-sm text-gray-600">{label}</p>
    </motion.div>
  );
}

// Team Detail Modal
interface TeamDetailModalProps {
  team: Team;
  statistics: TeamStatistics | null;
  onClose: () => void;
}

function TeamDetailModal({
  team,
  statistics,
  onClose,
}: TeamDetailModalProps) {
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
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                {team.isPersonalTeam ? (
                  <Crown className="w-8 h-8 text-white" />
                ) : (
                  <Users className="w-8 h-8 text-white" />
                )}
              </div>
              <div>
                <h2 className="text-white mb-1">{team.name}</h2>
                <p className="text-blue-100 text-sm">
                  Team Details
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <InfoItem
              label="Owner"
              value={team.ownerName || "Unknown"}
            />
            <InfoItem
              label="Created Date"
              value={new Date(
                team.dateCreated,
              ).toLocaleDateString("vi-VN")}
            />
            <InfoItem
              label="Status"
              value={team.isActive ? "Hoạt động" : "Tạm ngưng"}
              valueColor={
                team.isActive
                  ? "text-green-600"
                  : "text-red-600"
              }
            />
            <InfoItem
              label="Type"
              value={
                team.isPersonalTeam
                  ? "Personal Team"
                  : "Regular Team"
              }
            />
          </div>

          {/* Description */}
          {team.description && (
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                Mô tả
              </label>
              <p className="text-gray-900 bg-gray-50 rounded-lg p-4">
                {team.description}
              </p>
            </div>
          )}

          {/* Statistics */}
          {statistics ? (
            <div>
              <label className="block text-sm text-gray-600 mb-4">
                Thống kê
              </label>
              <div className="grid grid-cols-3 gap-4">
                <StatItem
                  icon={Users}
                  label="Members"
                  value={statistics.totalMembers}
                  color="blue"
                />
                <StatItem
                  icon={FolderOpen}
                  label="Spaces"
                  value={statistics.totalSpaces}
                  color="purple"
                />
                <StatItem
                  icon={ListChecks}
                  label="Lists"
                  value={statistics.totalLists}
                  color="green"
                />
                <StatItem
                  icon={Target}
                  label="Tasks"
                  value={statistics.totalTasks}
                  color="orange"
                />
                <StatItem
                  icon={CheckCircle}
                  label="Completed"
                  value={statistics.completedTasks}
                  color="green"
                />
                <StatItem
                  icon={Activity}
                  label="Activities"
                  value={statistics.activitiesCount}
                  color="blue"
                />
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 text-sm">
                Đang tải thống kê...
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// Info Item Component
function InfoItem({
  label,
  value,
  valueColor = "text-gray-900",
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">
        {label}
      </label>
      <p className={`text-sm ${valueColor}`}>{value}</p>
    </div>
  );
}

// Stat Item Component
function StatItem({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
}) {
  const colorClasses: { [key: string]: string } = {
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <div
          className={`w-8 h-8 ${colorClasses[color]} rounded-lg flex items-center justify-center`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl text-gray-900 mb-1">{value}</p>
      <p className="text-xs text-gray-600">{label}</p>
    </div>
  );
}