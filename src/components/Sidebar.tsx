import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  User,
  CheckSquare,
  Calendar,
  List,
  Star,
  Plus,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Hash,
  FileText,
  X,
  Check,
  MoreVertical,
  Edit2,
  Trash2,
  MessageSquare,
  Activity,
  Menu,
  ChevronLeft,
} from "lucide-react";
import { TeamSwitcher } from "./TeamSwitcher";
import { toast } from "react-toastify";

interface Team {
  teamId: string;
  name: string;
  description: string;
  dateCreated: string;
}

interface Space {
  spaceId: string;
  teamId: string;
  name: string;
  description?: string;
  color: string;
  dateCreated: string;
}

interface SidebarProps {
  selectedView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  teams: Team[];
  currentTeam: Team | null;
  onTeamChange: (team: Team) => void;
  onCreateTeam: () => void;
  onTeamDeleted: (teamId: string) => void;
}

export function Sidebar({
  selectedView,
  onViewChange,
  onLogout,
  teams,
  currentTeam,
  onTeamChange,
  onCreateTeam,
  onTeamDeleted,
}: SidebarProps) {
  const [showTeams, setShowTeams] = useState(true);
  const [expandedTeams, setExpandedTeams] = useState<
    Set<string>
  >(new Set());
  const [teamLists, setTeamLists] = useState<{
    [teamId: string]: Space[];
  }>({});
  const [loadingLists, setLoadingLists] = useState<Set<string>>(
    new Set(),
  );
  const [creatingSpaceForTeam, setCreatingSpaceForTeam] = useState<string | null>(null);
  const [newSpaceName, setNewSpaceName] = useState("");
  const [isCreatingSpace, setIsCreatingSpace] = useState(false);
  
  // Favorites (UI-only, stored in localStorage)
  const [favoriteTeams, setFavoriteTeams] = useState<Set<string>>(new Set());

  useEffect(() => {
    const raw = localStorage.getItem("favoriteTeams");
    if (raw) {
      try {
        const arr = JSON.parse(raw) as string[];
        setFavoriteTeams(new Set(arr));
      } catch (e) {
        console.error("Failed to parse favoriteTeams from localStorage", e);
      }
    }
  }, []);

  const saveFavoriteTeams = (set: Set<string>) => {
    try {
      localStorage.setItem("favoriteTeams", JSON.stringify(Array.from(set)));
    } catch (e) {
      console.error("Failed to save favoriteTeams to localStorage", e);
    }
  };

  const toggleFavorite = (teamId: string) => {
    const newSet = new Set(favoriteTeams);
    if (newSet.has(teamId)) newSet.delete(teamId);
    else newSet.add(teamId);
    setFavoriteTeams(newSet);
    saveFavoriteTeams(newSet);
  };

  // Keep favorites in sync if teams list changes (remove deleted teams)
  useEffect(() => {
    const teamIds = new Set(teams.map((t) => t.teamId));
    const filtered = new Set(Array.from(favoriteTeams).filter((id) => teamIds.has(id)));
    if (filtered.size !== favoriteTeams.size) {
      setFavoriteTeams(filtered);
      saveFavoriteTeams(filtered);
    }
  }, [teams, favoriteTeams]);

  // Menu 3 chấm states
  const [teamMenuOpen, setTeamMenuOpen] = useState<string | null>(null);
  const [spaceMenuOpen, setSpaceMenuOpen] = useState<string | null>(null);
  
  // Rename states
  const [renamingTeamId, setRenamingTeamId] = useState<string | null>(null);
  const [renameTeamValue, setRenameTeamValue] = useState("");
  const [renamingSpaceId, setRenamingSpaceId] = useState<string | null>(null);
  const [renameSpaceValue, setRenameSpaceValue] = useState("");

  // Assigned tasks count
  const [assignedTasksCount, setAssignedTasksCount] = useState<number>(0);

  // Fetch assigned tasks count when component mounts
  useEffect(() => {
    fetchAssignedTasksCount();
  }, []);

  const fetchAssignedTasksCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      
      if (!userId) {
        console.error("No userId found");
        return;
      }

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/user/${userId}`,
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
        setAssignedTasksCount(data.length || 0);
      } else {
        console.error("Failed to fetch assigned tasks count");
      }
    } catch (error) {
      console.error("Error fetching assigned tasks count:", error);
    }
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        setTeamMenuOpen(null);
        setSpaceMenuOpen(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const toggleTeamExpand = async (teamId: string) => {
    const newExpandedTeams = new Set(expandedTeams);

    if (expandedTeams.has(teamId)) {
      // Collapse
      newExpandedTeams.delete(teamId);
    } else {
      // Expand
      newExpandedTeams.add(teamId);

      // Fetch lists nếu chưa có
      if (!teamLists[teamId]) {
        await fetchLists(teamId);
      }
    }

    setExpandedTeams(newExpandedTeams);
  };

  const fetchLists = async (teamId: string) => {
    setLoadingLists((prev) => new Set(prev).add(teamId));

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
        },
      );

      if (response.ok) {
        const data = await response.json();
        
        // Filter spaces theo teamId
        const filteredSpaces = data.filter((space: Space) => space.teamId === teamId);
        
        setTeamLists((prev) => ({
          ...prev,
          [teamId]: filteredSpaces,
        }));
      } else {
        console.error("Failed to fetch lists");
      }
    } catch (error) {
      console.error("Error fetching lists:", error);
    } finally {
      setLoadingLists((prev) => {
        const newSet = new Set(prev);
        newSet.delete(teamId);
        return newSet;
      });
    }
  };

  const createSpace = async (teamId: string) => {
    if (!newSpaceName.trim()) return;

    setIsCreatingSpace(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            teamId: teamId,
            name: newSpaceName.trim(),
          }),
        },
      );

      if (response.ok) {
        // Reset form
        setNewSpaceName("");
        setCreatingSpaceForTeam(null);
        
        // Refresh danh sách spaces
        await fetchLists(teamId);
      } else {
        console.error("Failed to create space");
        alert("Không thể tạo space. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error creating space:", error);
      alert("Đã xảy ra lỗi khi tạo space.");
    } finally {
      setIsCreatingSpace(false);
    }
  };

  const handleCancelCreateSpace = () => {
    setCreatingSpaceForTeam(null);
    setNewSpaceName("");
  };

  // Team Functions
  const handleRenameTeam = async (teamId: string) => {
    if (!renameTeamValue.trim()) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams/${teamId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            name: renameTeamValue.trim(),
          }),
        },
      );

      if (response.ok) {
        // Refresh teams list - cần trigger từ parent component
        setRenamingTeamId(null);
        setRenameTeamValue("");
        setTeamMenuOpen(null);
        window.location.reload(); // Temporary solution
      } else {
        alert("Không thể đổi tên team. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error renaming team:", error);
      alert("Đã xảy ra lỗi khi đổi tên team.");
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm("Bạn có chắc chắn muốn rời khỏi team này?")) return;

    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      if (!userId) {
        alert("Không tìm thấy thông tin người dùng");
        return;
      }

      // Sử dụng API TeamMembers để xóa member khỏi team
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/${teamId}/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        toast.success("Đã rời khỏi team thành công!");
        setTeamMenuOpen(null);
        // Refresh lại danh sách teams
        onTeamDeleted(teamId);
      } else {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        toast.error("Không thể rời khỏi team. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error leaving team:", error);
      toast.error("Đã xảy ra lỗi khi rời team.");
    }
  };

  // Space Functions
  const handleRenameSpace = async (spaceId: string, teamId: string, newName: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/${spaceId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            name: newName,
          }),
        },
      );

      if (response.ok) {
        await fetchLists(teamId);
      } else {
        alert("Không thể đổi tên space. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error renaming space:", error);
      alert("Đã xảy ra lỗi khi đổi tên space.");
    }
  };

  const handleDeleteSpace = async (spaceId: string, teamId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa space này?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/${spaceId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        await fetchLists(teamId);
      } else {
        alert("Không thể xóa space. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error deleting space:", error);
      alert("Đã xảy ra lỗi khi xóa space.");
    }
  };

  const menuItems = [
    { id: "home", icon: Home, label: "Home", count: null },
    {
      id: "ai-chatbot",
      icon: MessageSquare,
      label: "AI Assistant",
      count: null,
    },
  ];

  const myTasksItems = [
    {
      id: "assigned-to-me",
      icon: User,
      label: "Assigned to me",
      count: null,
    },
    {
      id: "personal-list",
      icon: List,
      label: "Personal List",
      count: null,
    },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Team Switcher Header */}
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <TeamSwitcher
          teams={teams}
          currentTeam={currentTeam}
          onTeamChange={onTeamChange}
          onCreateTeam={onCreateTeam}
        />
      </div>

      {/* Main Menu */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Top Menu Items */}
        <div className="space-y-1 mb-6">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                selectedView === item.id
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span className="flex-1 text-left">
                {item.label}
              </span>
              {item.count !== null && (
                <span className="text-xs text-gray-400">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* My Tasks Section */}
        <div className="mb-6">
          <div className="flex items-center gap-2 px-3 py-2 mb-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">My Tasks</span>
          </div>
          <div className="space-y-1 ml-2">
            {myTasksItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  selectedView === item.id
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="flex-1 text-left">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors ml-2 mt-1">
            <span className="text-xs">More</span>
          </button>
        </div>

        {/* Favorites Section */}
        <div className="mb-6">
          <div className="flex items-center gap-2 px-3 py-2 mb-2">
            <Star className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Favorites</span>
          </div>
          <div className="ml-2 text-gray-500 px-3 py-2">
            <p className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              <span>
                Click ⭐️ to add favorites to your sidebar.
              </span>
            </p>
          </div>
        </div>

        {/* Teams Section */}
        <div>
          <div className="flex items-center gap-2 px-3 py-2 mb-2">
            <button
              onClick={() => setShowTeams(!showTeams)}
              className="flex items-center gap-2 hover:bg-gray-100 rounded px-1 -ml-1"
            >
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  showTeams ? "" : "-rotate-90"
                }`}
              />
              <span className="text-gray-600">Teams</span>
            </button>
            <button
              onClick={onCreateTeam}
              className="ml-auto hover:bg-gray-100 rounded p-1"
            >
              <Plus className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          {showTeams && (
            <div className="space-y-1 ml-2">
              {/* Favorites Section (UI-only) */}
              {Array.from(favoriteTeams).length > 0 && (
                <div className="mb-2">
                  <div className="text-xs text-gray-500 px-2 pb-1 flex items-center justify-between">
                    <span>Favorites</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setFavoriteTeams(new Set()); saveFavoriteTeams(new Set()); }}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="space-y-1 ml-2">
                    {teams.filter(t => favoriteTeams.has(t.teamId)).map((team) => (
                      <div
                        key={`fav-${team.teamId}`}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                        onClick={() => onTeamChange(team)}
                      >
                        <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0 text-white text-xs">
                          {getInitials(team.name)}
                        </div>
                        <span className="flex-1 text-left text-xs">{team.name}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(team.teamId); }}
                          className="p-1 hover:bg-gray-100 rounded"
                          title={favoriteTeams.has(team.teamId) ? 'Unfavorite' : 'Add to favorites'}
                        >
                          <Star className={`w-4 h-4 ${favoriteTeams.has(team.teamId) ? 'text-yellow-500' : 'text-gray-400'}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {teams.length > 0 ? (
                teams.map((team) => (
                  <div key={team.teamId}>
                    {/* Team Button */}
                    <div className="flex items-center gap-1 group">
                      <button
                        onClick={() =>
                          toggleTeamExpand(team.teamId)
                        }
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                      >
                        {expandedTeams.has(team.teamId) ? (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      
                      {renamingTeamId === team.teamId ? (
                        <div className="flex-1 bg-white border border-blue-300 rounded-lg px-2 py-1 flex items-center gap-1">
                          <input
                            type="text"
                            value={renameTeamValue}
                            onChange={(e) => setRenameTeamValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleRenameTeam(team.teamId);
                              }
                              if (e.key === 'Escape') {
                                setRenamingTeamId(null);
                                setRenameTeamValue("");
                              }
                            }}
                            className="flex-1 text-xs border-0 focus:outline-none focus:ring-0 p-0"
                            autoFocus
                          />
                          <button
                            onClick={() => handleRenameTeam(team.teamId)}
                            className="p-1 hover:bg-green-50 rounded text-green-600"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              setRenamingTeamId(null);
                              setRenameTeamValue("");
                            }}
                            className="p-1 hover:bg-red-50 rounded text-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => onTeamChange(team)}
                            className={`flex-1 flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                              currentTeam?.teamId === team.teamId
                                ? "bg-blue-50 text-blue-600"
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                              <span className="text-white text-xs">
                                {getInitials(team.name)}
                              </span>
                            </div>
                            <span className="flex-1 text-left">
                              {team.name}
                            </span>
                          </button>
                          
                          {/* Favorite toggle */}
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleFavorite(team.teamId); }}
                            className="p-1 hover:bg-gray-100 rounded opacity-100 group-hover:opacity-100 transition-opacity"
                            title={favoriteTeams.has(team.teamId) ? 'Unfavorite' : 'Add to favorites'}
                          >
                            <Star className={`w-4 h-4 ${favoriteTeams.has(team.teamId) ? 'text-yellow-500' : 'text-gray-400'}`} />
                          </button>

                          {/* Team Menu 3 chấm */}
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setTeamMenuOpen(teamMenuOpen === team.teamId ? null : team.teamId);
                              }}
                              className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreVertical className="w-4 h-4 text-gray-600" />
                            </button>
                            
                            {teamMenuOpen === team.teamId && (
                              <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenameTeamValue(team.name);
                                    setRenamingTeamId(team.teamId);
                                    setTeamMenuOpen(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 rounded-t-lg"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>Rename</span>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTeam(team.teamId);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-b-lg"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Lists - Hiển thị khi team được expand */}
                    {expandedTeams.has(team.teamId) && (
                      <div className="ml-8 mt-1 space-y-1">
                        {loadingLists.has(team.teamId) ? (
                          <div className="px-3 py-2 text-gray-500 text-xs">
                            <div className="animate-pulse">
                              Loading lists...
                            </div>
                          </div>
                        ) : teamLists[team.teamId]?.length >
                          0 ? (
                          teamLists[team.teamId].map((list) => {
                            const isSelected = selectedView === `space-${list.spaceId}`;
                            
                            return (
                            <div key={list.spaceId} className="relative">
                              {renamingSpaceId === list.spaceId ? (
                                <div className="w-full bg-white border border-blue-300 rounded-lg px-2 py-1 flex items-center gap-1">
                                  <FileText className="w-4 h-4 flex-shrink-0 text-gray-400" />
                                  <input
                                    type="text"
                                    value={renameSpaceValue}
                                    onChange={(e) => setRenameSpaceValue(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleRenameSpace(list.spaceId, team.teamId, renameSpaceValue);
                                        setRenamingSpaceId(null);
                                        setRenameSpaceValue("");
                                      }
                                      if (e.key === 'Escape') {
                                        setRenamingSpaceId(null);
                                        setRenameSpaceValue("");
                                      }
                                    }}
                                    className="flex-1 text-xs border-0 focus:outline-none focus:ring-0 p-0"
                                    autoFocus
                                  />
                                  <button
                                    onClick={() => {
                                      handleRenameSpace(list.spaceId, team.teamId, renameSpaceValue);
                                      setRenamingSpaceId(null);
                                      setRenameSpaceValue("");
                                    }}
                                    className="p-1 hover:bg-green-50 rounded text-green-600"
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setRenamingSpaceId(null);
                                      setRenameSpaceValue("");
                                    }}
                                    className="p-1 hover:bg-red-50 rounded text-red-600"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 group">
                                  <button
                                    onClick={() =>
                                      onViewChange(
                                        `space-${list.spaceId}`,
                                      )
                                    }
                                    className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                                      isSelected
                                        ? "bg-blue-50 text-blue-600"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }`}
                                  >
                                    <FileText className="w-4 h-4" />
                                    <span className="flex-1 text-left text-xs">
                                      {list.name}
                                    </span>
                                  </button>
                                  
                                  {/* Space Menu 3 chấm */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSpaceMenuOpen(spaceMenuOpen === list.spaceId ? null : list.spaceId);
                                    }}
                                    className="p-1 hover:bg-gray-200 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <MoreVertical className="w-3 h-3 text-gray-600" />
                                  </button>
                                </div>
                              )}
                              
                              {/* Dropdown Menu - Đặt ngoài để tránh duplicate */}
                              {spaceMenuOpen === list.spaceId && (
                                <div 
                                  className="absolute right-0 top-full mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-[9999]"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setRenameSpaceValue(list.name);
                                      setRenamingSpaceId(list.spaceId);
                                      setSpaceMenuOpen(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 rounded-t-lg"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                    <span>Rename</span>
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteSpace(list.spaceId, team.teamId);
                                      setSpaceMenuOpen(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-b-lg"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              )}
                            </div>
                            );
                          })
                        ) : (
                          <div className="px-3 py-2 text-gray-400 text-xs">
                            Chưa có List nào
                          </div>
                        )}
                        {creatingSpaceForTeam === team.teamId ? (
                          <div className="w-full bg-white border border-blue-300 rounded-lg p-2">
                            <input
                              type="text"
                              value={newSpaceName}
                              onChange={(e) => setNewSpaceName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !isCreatingSpace) {
                                  createSpace(team.teamId);
                                }
                                if (e.key === 'Escape') {
                                  handleCancelCreateSpace();
                                }
                              }}
                              placeholder="Nhập tên Space..."
                              className="w-full px-2 py-1 text-xs border-0 focus:outline-none focus:ring-0 mb-2"
                              autoFocus
                              disabled={isCreatingSpace}
                            />
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={handleCancelCreateSpace}
                                disabled={isCreatingSpace}
                                className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                              >
                                Hủy
                              </button>
                              <button
                                onClick={() => createSpace(team.teamId)}
                                disabled={isCreatingSpace || !newSpaceName.trim()}
                                className="px-2 py-1 text-xs bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isCreatingSpace ? 'Đang tạo...' : 'Tạo'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setCreatingSpaceForTeam(team.teamId)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span className="flex-1 text-left text-xs">
                              New List
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="px-3 py-2 text-gray-500">
                  <p className="flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    <span>Chưa có Team nào</span>
                  </p>
                </div>
              )}
              <button
                onClick={onCreateTeam}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span className="flex-1 text-left">
                  New Team
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-gray-200 space-y-1 flex-shrink-0">
        <button 
          onClick={() => onViewChange("activity-log")}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            selectedView === "activity-log"
              ? "bg-blue-50 text-blue-600"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Lịch sử hoạt động</span>
        </button>
        <button 
          onClick={() => onViewChange("user-profile")}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            selectedView === "user-profile"
              ? "bg-blue-50 text-blue-600"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Hồ sơ cá nhân</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}