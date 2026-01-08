import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  CheckCircle2,
  Circle,
  Clock,
  TrendingUp,
  Users,
  FolderKanban,
  Calendar,
  BarChart3,
  Zap,
  Target,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { NotificationPanel } from "./NotificationPanel";

interface Task {
  id: string;
  name: string;
  status: string;
  priority: string;
  dueDate: string | null;
  listId: string;
  dateUpdated?: string;
  dateCreated?: string;
}

interface Team {
  teamId: string;
  name: string;
  description: string;
  color: string | null;
  avatar: string | null;
}

interface Stats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalTeams: number;
  totalSpaces: number;
}

export function HomeView() {
  const [stats, setStats] = useState<Stats>({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    totalTeams: 0,
    totalSpaces: 0,
  });
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const userName = localStorage.getItem("userName") || "User";

  useEffect(() => {
    fetchTeams();
  }, []);

  useEffect(() => {
    if (selectedTeam) {
      fetchDashboardData(selectedTeam.teamId);
    }
  }, [selectedTeam]);

  const fetchTeams = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      const teamsResponse = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (teamsResponse.ok) {
        const teamsData = await teamsResponse.json();
        // Get all teams (including personal)
        const allTeams = teamsData
          .filter((tm: any) => tm.teams)
          .map((tm: any) => tm.teams);
        
        setTeams(allTeams);
        
        // Auto-select first non-personal team or personal if no other teams
        const firstRealTeam = allTeams.find(
          (t: Team) => !t.name.startsWith("[PERSONAL]")
        );
        const defaultTeam = firstRealTeam || allTeams[0];
        
        if (defaultTeam) {
          setSelectedTeam(defaultTeam);
        }
      }
    } catch (error) {
      console.error("❌ Error fetching teams:", error);
    }
  };

  const fetchDashboardData = async (teamId: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");

      console.log("🔍 Fetching dashboard summary for team:", teamId);

      // NEW: Use Dashboard Summary API - Much better!
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Dashboard/summary?teamId=${teamId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      console.log(`📡 Dashboard API response status: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log("📊 Dashboard data received:", data);

        // 🔥 FALLBACK: If backend returns 0 for inProgressTasks but we have tasks, recalculate
        let calculatedInProgress = data.inProgressTasks || 0;
        
        // If API returns 0 but we have total tasks, let's fetch and recalculate
        if (calculatedInProgress === 0 && data.totalTasks > 0) {
          console.log("🔧 Backend returned 0 for IN PROGRESS, fetching all tasks to recalculate...");
          try {
            // Fetch spaces for this team
            const spacesResponse = await fetch(
              `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/team/${teamId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                  "ngrok-skip-browser-warning": "true",
                },
              }
            );
            
            if (spacesResponse.ok) {
              const spaces = await spacesResponse.json();
              let allTasks: any[] = [];
              
              // Fetch tasks for each space
              for (const space of spaces) {
                const listsResponse = await fetch(
                  `https://draconially-tintometric-stevie.ngrok-free.dev/api/Lists/space/${space.spaceId}`,
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                      "ngrok-skip-browser-warning": "true",
                    },
                  }
                );
                
                if (listsResponse.ok) {
                  const lists = await listsResponse.json();
                  
                  for (const list of lists) {
                    const tasksResponse = await fetch(
                      `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/list/${list.listId}`,
                      {
                        headers: {
                          Authorization: `Bearer ${token}`,
                          "Content-Type": "application/json",
                          "ngrok-skip-browser-warning": "true",
                        },
                      }
                    );
                    
                    if (tasksResponse.ok) {
                      const tasks = await tasksResponse.json();
                      allTasks = [...allTasks, ...tasks];
                    }
                  }
                }
              }
              
             // Now calculate the correct numbers
              const completedCount = allTasks.filter(
                (t) => {
                  const s = t.status?.toUpperCase() || "";
                  return s === "COMPLETE" || s === "COMPLETED" || s === "DONE";
                }
              ).length;
              
              const inProgressCount = allTasks.filter(
                (t) => {
                  const s = t.status?.toUpperCase() || "";
                  return (
                    s === "IN PROGRESS" || 
                    s === "IN_PROGRESS" ||
                    s === "INPROGRESS" ||
                    s === "DOING" ||      // Thường database hay lưu là DOING
                    s === "PROCESSING"
                  );
                }
              ).length;
              
              // Tính Pending count trực tiếp thay vì trừ lùi để tránh sai số
              const pendingCount = allTasks.filter(
                (t) => {
                  const s = t.status?.toUpperCase() || "";
                  return (
                    s === "TO DO" || 
                    s === "TODO" ||
                    s === "PENDING" || 
                    s === "OPEN"
                  );
                }
              ).length;

              // Log để kiểm tra
              console.log("✅ Recalculated task counts:", {
                total: allTasks.length,
                completed: completedCount,
                inProgress: inProgressCount,
                pending: pendingCount,
                rawStatuses: allTasks.map(t => t.status) // Xem status gốc
              });
              
              // Update with recalculated values
              setStats({
                totalTasks: allTasks.length,
                completedTasks: completedCount,
                inProgressTasks: inProgressCount,
                pendingTasks: pendingCount,
                totalTeams: 1,
                totalSpaces: data.totalSpaces || spaces.length || 0,
              });
              
              // Set recent tasks (sort by dateUpdated/dateCreated)
              const sortedTasks = allTasks
                .sort((a, b) => {
                  const dateA = new Date(a.dateUpdated || a.dateCreated || 0).getTime();
                  const dateB = new Date(b.dateUpdated || b.dateCreated || 0).getTime();
                  return dateB - dateA;
                })
                .slice(0, 10);
              setRecentTasks(sortedTasks);
              
              console.log("✅ Dashboard recalculated successfully!");
              return; // Early return, we've set the stats
            }
          } catch (recalcError) {
            console.error("❌ Error recalculating tasks:", recalcError);
            // Fall through to use backend data
          }
        }

        // Map API response to our stats (if no recalculation was done)
        setStats({
          totalTasks: data.totalTasks || 0,
          completedTasks: data.completedTasks || 0,
          inProgressTasks: calculatedInProgress,
          pendingTasks: data.totalTasks - data.completedTasks - calculatedInProgress || 0,
          totalTeams: 1, // Current team
          totalSpaces: data.totalSpaces || 0,
        });

        // Set recent tasks from API
        if (data.recentTasks && Array.isArray(data.recentTasks)) {
          setRecentTasks(data.recentTasks);
          console.log(`✅ Loaded ${data.recentTasks.length} recent tasks`);
        } else {
          setRecentTasks([]);
        }

        console.log("✅ Dashboard loaded successfully:", {
          totalTasks: data.totalTasks,
          completed: data.completedTasks,
          inProgress: calculatedInProgress,
          spaces: data.totalSpaces,
          recentTasks: data.recentTasks?.length || 0,
        });
      } else {
        console.error(`❌ Dashboard API error: ${response.status}`);
        // Reset stats if API fails
        setStats({
          totalTasks: 0,
          completedTasks: 0,
          inProgressTasks: 0,
          pendingTasks: 0,
          totalTeams: 1,
          totalSpaces: 0,
        });
        setRecentTasks([]);
      }
    } catch (error) {
      console.error("❌ Error fetching dashboard data:", error);
      // Reset on error
      setStats({
        totalTasks: 0,
        completedTasks: 0,
        inProgressTasks: 0,
        pendingTasks: 0,
        totalTeams: 1,
        totalSpaces: 0,
      });
      setRecentTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getProgressPercentage = () => {
    if (stats.totalTasks === 0) return 0;
    return Math.round((stats.completedTasks / stats.totalTasks) * 100);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toUpperCase()) {
      case "HIGH":
        return "text-red-600 bg-red-50";
      case "MEDIUM":
        return "text-yellow-600 bg-yellow-50";
      case "LOW":
        return "text-green-600 bg-green-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETE": // API returns "COMPLETE"
      case "DONE":
      case "COMPLETED":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case "IN PROGRESS":
        return <Clock className="w-4 h-4 text-blue-600" />;
      default:
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4 mb-2">
            <h1 className="text-3xl text-gray-900">
              👋 Xin chào, {userName}!
            </h1>
            
            {/* Right Side: Team Selector + Notification */}
            <div className="flex items-center gap-3">
              {/* Notification Panel */}
              <NotificationPanel userId={localStorage.getItem("userId") || ""} />
              
              {/* Team Selector */}
              {teams.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowTeamDropdown(!showTeamDropdown)}
                    className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200 hover:border-purple-300 transition-colors"
                  >
                    <Users className="w-4 h-4 text-purple-600" />
                    <span className="text-sm">
                      {selectedTeam?.name || "Chọn team"}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>

                  {/* Dropdown */}
                  {showTeamDropdown && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-80 overflow-auto">
                      {teams.map((team) => (
                        <button
                          key={team.teamId}
                          onClick={() => {
                            setSelectedTeam(team);
                            setShowTeamDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                            selectedTeam?.teamId === team.teamId
                              ? "bg-purple-50 text-purple-600"
                              : "text-gray-700"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate">
                                {team.name.startsWith("[PERSONAL]")
                                  ? team.name.replace("[PERSONAL] ", "🏠 ")
                                  : team.name}
                              </p>
                              {team.description && (
                                <p className="text-xs text-gray-500 truncate">
                                  {team.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className="text-gray-600">
            {selectedTeam 
              ? `Tổng quan công việc của team ${selectedTeam.name}`
              : "Đây là tổng quan công việc của bạn hôm nay"}
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Tasks */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Tổng số Task</h3>
            <p className="text-3xl text-gray-900">{stats.totalTasks}</p>
          </motion.div>

          {/* Completed Tasks */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl">✅</span>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Đã hoàn thành</h3>
            <p className="text-3xl text-gray-900">{stats.completedTasks}</p>
            <div className="mt-2 flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span>{getProgressPercentage()}%</span>
            </div>
          </motion.div>

          {/* In Progress */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-2xl">⚡</span>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Đang thực hiện</h3>
            <p className="text-3xl text-gray-900">{stats.inProgressTasks}</p>
          </motion.div>

          {/* Pending */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <span className="text-2xl">⏳</span>
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Đang chờ</h3>
            <p className="text-3xl text-gray-900">{stats.pendingTasks}</p>
          </motion.div>
        </div>

        {/* Progress Chart & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Progress Overview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg text-gray-900">Tiến độ công việc</h2>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Hoàn thành: {getProgressPercentage()}%</span>
                <span>
                  {stats.completedTasks}/{stats.totalTasks} tasks
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${getProgressPercentage()}%` }}
                  transition={{ duration: 1, delay: 0.6 }}
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                />
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl mb-1">{stats.completedTasks}</p>
                <p className="text-xs text-gray-600">Hoàn thành</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl mb-1">{stats.inProgressTasks}</p>
                <p className="text-xs text-gray-600">Đang làm</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <p className="text-2xl mb-1">{stats.pendingTasks}</p>
                <p className="text-xs text-gray-600">Chờ xử lý</p>
              </div>
            </div>
          </motion.div>

          {/* Workspace Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-2 mb-6">
              <FolderKanban className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg text-gray-900">Workspace</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-purple-600" />
                  <span className="text-sm text-gray-700">Teams</span>
                </div>
                <span className="text-xl text-purple-600">
                  {stats.totalTeams}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-gray-700">Spaces</span>
                </div>
                <span className="text-xl text-blue-600">
                  {stats.totalSpaces}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg text-gray-900">Tasks gần đây</h2>
          </div>

          {recentTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <LayoutDashboard className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">Chưa có task nào</p>
              <p className="text-sm text-gray-400 mt-1">
                Bắt đầu tạo task đầu tiên của bạn!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
                >
                  <div className="flex-shrink-0">
                    {getStatusIcon(task.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm text-gray-900 truncate">
                      {task.name}
                    </h3>
                    {task.dueDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        📅{" "}
                        {new Date(task.dueDate).toLocaleDateString("vi-VN")}
                      </p>
                    )}
                  </div>
                  {task.priority && (
                    <span
                      className={`px-2 py-1 rounded text-xs ${getPriorityColor(
                        task.priority
                      )}`}
                    >
                      {task.priority}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}