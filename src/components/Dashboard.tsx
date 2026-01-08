import { useState, useEffect } from "react";
import { CollapsibleSidebar } from "./CollapsibleSidebar";
import { TaskView } from "./TaskView";
import { SpacesView } from "./SpacesView";
import { ListView } from "./ListView";
import { CreateFirstTeamModal } from "./CreateFirstTeamModal";
import { CreateTeamModal } from "./CreateTeamModal";
import { PersonalWorkspace } from "./PersonalWorkspace";
import { AIChatBot } from "./AIChatBot";
import { HomeView } from "./HomeView";
import { ChatbotView } from "./ChatbotView";
import { NotificationPanel } from "./NotificationPanel";
import { UserProfile } from "./UserProfile";
import { ActivityLog } from "./ActivityLog";
import { toast } from "sonner@2.0.3";

interface Team {
  teamId: string;
  name: string;
  description: string;
  dateCreated: string;
}

interface TeamMember {
  teamMemberId: string;
  teamId: string;
  userId: string;
  role: string;
  dateJoined: string;
  teams: Team;
}

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [selectedView, setSelectedView] = useState("team-spaces");
  const [teams, setTeams] = useState<Team[]>([]);
  const [currentTeam, setCurrentTeam] = useState<Team | null>(
    null,
  );
  const [isLoadingTeams, setIsLoadingTeams] = useState(true);
  const [showCreateTeamModal, setShowCreateTeamModal] =
    useState(false);
  const [showCreateNewTeamModal, setShowCreateNewTeamModal] =
    useState(false);
  // Thêm state để track spaceId hiện tại
  const [currentSpaceId, setCurrentSpaceId] = useState<string | null>(null);
  // Thêm state để track listId hiện tại
  const [currentListId, setCurrentListId] = useState<string | null>(null);
  
  // 🔥 THÊM STATE ĐỂ MỞ TASK DETAIL DRAWER TỪ CHATBOT
  const [taskDetailTaskId, setTaskDetailTaskId] = useState<string | null>(null);
  
  // 🔥 THÊM STATE ĐỂ TRIGGER REFRESH DATA TỪ CHATBOT
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const handleOpenTaskFromChat = (taskId: string) => {
    setTaskDetailTaskId(taskId);
    // Optional: Switch to task view
    // setSelectedView("list-" + currentListId);
  };

  // 🔥 HANDLER ĐỂ MỞ TASK TỪ NOTIFICATION
  const handleOpenTaskFromNotification = (taskId: string) => {
    setTaskDetailTaskId(taskId);
    // Optional: Auto-navigate to the list containing this task
  };

  // 🔥 HANDLER ĐỂ REFRESH DATA TỪ CHATBOT
  const handleRefreshFromChatbot = () => {
    setRefreshTrigger(prev => prev + 1); // Trigger re-render
  };

  useEffect(() => {
    fetchMyTeams();
  }, []);

  const fetchMyTeams = async () => {
    setIsLoadingTeams(true);
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId"); // Lấy dynamic userId

      if (!userId) {
        toast.error("Không tìm thấy thông tin người dùng");
        setIsLoadingTeams(false);
        return;
      }

      // Gọi API lấy danh sách TeamMembers của user
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data: TeamMember[] = await response.json();

        // Kiểm tra xem có dữ liệu không
        if (data && data.length > 0) {
          // TRƯỜNG HỢP 1: Đã có Team
          // Lấy team đầu tiên

          // Filter ra Personal Team (không hiển thị trong sidebar)
          const filteredTeamMembers = data.filter(
            (tm) => tm.teams && !tm.teams.name.startsWith("[PERSONAL]")
          );

          if (filteredTeamMembers.length > 0) {
            const firstTeamMember = filteredTeamMembers[0];

            // Kiểm tra an toàn: firstTeamMember có team object không?
            if (firstTeamMember && firstTeamMember.teams) {
              // Extract danh sách Team từ TeamMembers (không bao gồm Personal Team)
              const extractedTeams = filteredTeamMembers
                .filter((tm) => tm.teams) // Lọc những item có team
                .map((tm) => tm.teams);

              setTeams(extractedTeams);

              // Lấy team object
              const firstTeamData = firstTeamMember.teams;
              const firstTeamId = firstTeamData.teamId;

              setCurrentTeam(firstTeamData);
              localStorage.setItem("currentTeamId", firstTeamId);
            } else {
              // Data có nhưng không có team object
              toast.error("Dữ liệu Team không hợp lệ");
              setShowCreateTeamModal(true);
            }
          } else {
            // Chỉ có Personal Team, không có team thật
            setShowCreateTeamModal(true);
          }
        } else {
          // TRƯỜNG HỢP 2: User chưa có Team nào (Mảng rỗng)
          // Set state để mở Modal bắt buộc tạo Team
          setShowCreateTeamModal(true);
        }
      } else {
        toast.error("Không thể tải danh sách Workspace");
      }
    } catch (error) {
      toast.error("Đã xảy ra lỗi khi tải Workspace");
    } finally {
      setIsLoadingTeams(false);
    }
  };

  const handleTeamCreated = () => {
    setShowCreateTeamModal(false);
    fetchMyTeams(); // Reload teams sau khi tạo xong
  };

  const handleTeamChange = (team: Team) => {
    setCurrentTeam(team);
    localStorage.setItem("currentTeamId", team.teamId);
    // Khi đổi team, hiển thị SpacesView
    setSelectedView("team-spaces");
  };

  const handleTeamDeleted = (deletedTeamId: string) => {
    // Nếu team bị xóa là team hiện tại, clear currentTeam
    if (currentTeam?.teamId === deletedTeamId) {
      setCurrentTeam(null);
      localStorage.removeItem("currentTeamId");
      setSelectedView("home");
    }
    
    // Refresh lại danh sách teams
    fetchMyTeams();
  };

  const handleTeamLeft = () => {
    // Khi user rời team, reset về home và refresh teams
    setCurrentTeam(null);
    localStorage.removeItem("currentTeamId");
    setSelectedView("home");
    fetchMyTeams();
    toast.success("Đã rời khỏi team thành công!");
  };

  const handleSpaceClick = (spaceId: string) => {
    // Khi click vào Space → Hiển thị ListView (danh sách Lists)
    setSelectedView(`space-${spaceId}`);
    setCurrentSpaceId(spaceId); // Lưu spaceId hiện tại
    localStorage.setItem("currentSpaceId", spaceId); // Lưu vào localStorage cho AIChatBot
  };

  const handleListClick = (listId: string) => {
    // Khi click vào List → Hiển thị TaskView
    setSelectedView(`list-${listId}`);
    setCurrentListId(listId); // Lưu listId hiện tại
    localStorage.setItem("currentListId", listId); // Lưu vào localStorage cho AIChatBot
  };

  // Render content dựa trên selectedView
  const renderContent = () => {
    // Case -1: Home View
    if (selectedView === "home") {
      return <HomeView />;
    }

    // Case -0.5: User Profile
    if (selectedView === "user-profile") {
      return <UserProfile onBack={() => setSelectedView("home")} />;
    }

    // Case -0.4: Activity Log
    if (selectedView === "activity-log") {
      if (!currentTeam) {
        return (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-gray-600">Vui lòng chọn team để xem lịch sử hoạt động</p>
          </div>
        );
      }
      return (
        <ActivityLog
          onBack={() => setSelectedView("team-spaces")}
          teamId={currentTeam.teamId}
        />
      );
    }

    // Case 0: AI Chatbot View
    if (selectedView === "ai-chatbot") {
      return (
        <ChatbotView 
          currentTeamId={currentTeam?.teamId} 
          currentSpaceId={currentSpaceId || undefined}
          currentListId={currentListId || undefined}
          onOpenTaskDetail={handleOpenTaskFromChat}
          onRefresh={handleRefreshFromChatbot}
        />
      );
    }

    // Case 1: Personal Workspace
    if (selectedView === "personal" || selectedView === "personal-list") {
      return <PersonalWorkspace />;
    }

    // Case 2: Team Spaces View
    if (selectedView === "team-spaces" && currentTeam) {
      return (
        <SpacesView
          currentTeam={currentTeam}
          onSpaceClick={handleSpaceClick}
          onShowActivityLog={() => setSelectedView("activity-log")}
          onTeamLeft={handleTeamLeft}
        />
      );
    }

    // Case 3: Space View (hiển thị Lists)
    if (selectedView.startsWith("space-")) {
      const spaceId = selectedView.replace("space-", "");
      return (
        <ListView
          spaceId={spaceId}
          onListClick={handleListClick}
          onBack={() => setSelectedView("team-spaces")}
        />
      );
    }

    // Case 4: List View (hiển thị Tasks) hoặc các view khác
    return (
      <TaskView
        selectedView={selectedView}
        currentTeam={currentTeam}
        taskDetailTaskId={taskDetailTaskId}
        setTaskDetailTaskId={setTaskDetailTaskId}
        onRefreshRequest={refreshTrigger}
        onBack={() => {
          // Quay lại ListView (space-{spaceId})
          if (currentSpaceId) {
            setSelectedView(`space-${currentSpaceId}`);
          }
        }}
      />
    );
  };

  // Loading state
  if (isLoadingTeams) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Modal bắt buộc tạo Team đầu tiên */}
      {showCreateTeamModal && (
        <CreateFirstTeamModal
          onTeamCreated={handleTeamCreated}
        />
      )}

      {/* Modal tạo Team mới (có thể đóng) */}
      {showCreateNewTeamModal && (
        <CreateTeamModal
          onClose={() => setShowCreateNewTeamModal(false)}
          onTeamCreated={handleTeamCreated}
        />
      )}

      <div className="flex h-screen bg-gray-50">
        <CollapsibleSidebar
          selectedView={selectedView}
          onViewChange={setSelectedView}
          onLogout={onLogout}
          teams={teams}
          currentTeam={currentTeam}
          onTeamChange={handleTeamChange}
          onCreateTeam={() => setShowCreateNewTeamModal(true)}
          onTeamDeleted={handleTeamDeleted}
          onTeamLeft={handleTeamLeft}
        />
        {renderContent()}
        
        {/* AI ChatBot - Floating button */}
        <AIChatBot 
          onOpenTaskDetail={handleOpenTaskFromChat} 
          onRefreshData={handleRefreshFromChatbot}
        />
        
        {/* 🔥 NOTIFICATION PANEL - Fixed positioned top-right */}
        <div className="fixed top-4 right-20 z-40">
          <NotificationPanel 
            userId={localStorage.getItem("userId") || ""} 
            onNotificationClick={handleOpenTaskFromNotification}
          />
        </div>
      </div>
    </>
  );
}