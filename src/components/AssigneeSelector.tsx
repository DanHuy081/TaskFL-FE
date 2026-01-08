import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserPlus, X, Trash2, Users } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface Assignee {
  userId: string;
  username: string;
  email: string;
  fullname: string;
}

interface TeamMember {
  userId: string;
  username: string;
  email: string;
  fullname: string;
  role: string;
}

interface AssigneeSelectorProps {
  taskId: string;
  teamId: string;
  assignees: Assignee[];
  onAssigneesChange: () => void;
  taskName?: string; // Add task name for notification
}

export function AssigneeSelector({
  taskId,
  teamId,
  assignees: initialAssignees,
  onAssigneesChange,
  taskName,
}: AssigneeSelectorProps) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [assignees, setAssignees] = useState<Assignee[]>(initialAssignees);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (teamId) {
      fetchTeamMembers();
    }
  }, [teamId]);

  useEffect(() => {
    if (taskId) {
      fetchAssignees();
    }
  }, [taskId]);

  const fetchAssignees = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/task/${taskId}/assignees`,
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
        console.log("✅ TaskAssignees API Response (New Endpoint):", data);
        
        const mappedAssignees: Assignee[] = data.map((item: any) => {
          console.log("👤 Assignee item:", item);
          
          // API returns: { userId, taskId, assignedAt, user: { userId, fullName, email, ... } }
          const userInfo = item.user;
          
          return {
            userId: item.userId,
            username: userInfo?.email?.split('@')[0] || "Unknown", // Extract username from email
            email: userInfo?.email || "No email",
            fullname: userInfo?.fullName || "Unknown User",
          };
        });
        
        console.log("✅ Mapped assignees:", mappedAssignees);
        setAssignees(mappedAssignees);
      }
    } catch (error) {
      console.error("❌ Error fetching assignees:", error);
    }
  };

  const fetchTeamMembers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/team/${teamId}`,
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
        const mappedMembers: TeamMember[] = data.map((item: any) => ({
          userId: item.userId,
          username: item.userFLs?.username || "Unknown",
          email: item.userFLs?.email || "No email",
          fullname:
            item.userFLs?.fullName ||
            item.userFLs?.username ||
            "Unknown User",
          role: item.role || "Member",
        }));
        setTeamMembers(mappedMembers);
      }
    } catch (error) {
      console.error("Error fetching team members:", error);
    }
  };

  // Create notification for assigned user
  const createAssignNotification = async (assignedUserId: string, assignedUserName: string) => {
    try {
      const token = localStorage.getItem("token");
      const currentUserName = localStorage.getItem("fullName") || localStorage.getItem("username") || "Someone";
      
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Notification",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            userId: assignedUserId,
            title: "📋 Task mới được giao",
            message: `${currentUserName} đã giao cho bạn task: "${taskName || "Untitled Task"}"`,
            type: "INFO",
            isRead: false,
            relatedEntityId: taskId,
            relatedEntityType: "Task",
          }),
        }
      );

      if (response.ok) {
        console.log("✅ Notification created for user:", assignedUserName);
      } else {
        console.error("❌ Failed to create notification");
      }
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  };

  const handleAssignUser = async (userId: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            taskId: taskId,
            userId: userId,
          }),
        }
      );

      if (response.ok) {
        toast.success(`Đã gán task "${taskName}" thành công!`);
        fetchAssignees(); // Refresh assignees
        onAssigneesChange();
        setShowDropdown(false);
        
        // Create notification for the assigned user
        const assignedUser = teamMembers.find(member => member.userId === userId);
        if (assignedUser) {
          createAssignNotification(userId, assignedUser.fullname);
        }
      } else {
        const errorText = await response.text();
        toast.error(errorText || "Không thể gán task");
      }
    } catch (error) {
      console.error("Error assigning task:", error);
      toast.error("Đã xảy ra lỗi khi gán task");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnassignUser = async (userId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/${taskId}/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        toast.success("Đã bỏ gán task");
        fetchAssignees(); // Refresh assignees
        onAssigneesChange();
      } else {
        toast.error("Không thể bỏ gán task");
      }
    } catch (error) {
      console.error("Error unassigning task:", error);
      toast.error("Đã xảy ra lỗi khi bỏ gán task");
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const getColorForUser = (userId: string) => {
    const colors = [
      "bg-blue-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-indigo-500",
      "bg-teal-500",
    ];
    const index = userId.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const availableMembers = teamMembers.filter(
    (member) => !assignees.find((a) => a.userId === member.userId)
  );

  return (
    <div className="space-y-3">
      {/* Current Assignees */}
      <div>
        <label className="block text-sm text-gray-700 mb-2">Assignees</label>
        {assignees.length === 0 ? (
          <p className="text-xs text-gray-400 mb-2">No one assigned yet</p>
        ) : (
          <div className="space-y-2 mb-3">
            {assignees.map((assignee) => (
              <div
                key={assignee.userId}
                className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg group hover:bg-gray-100 transition-colors"
              >
                <div
                  className={`w-8 h-8 rounded-full ${getColorForUser(
                    assignee.userId
                  )} flex items-center justify-center flex-shrink-0`}
                >
                  <span className="text-white text-xs">
                    {getInitials(assignee.fullname || assignee.username)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 truncate">
                    {assignee.fullname || assignee.username}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {assignee.email}
                  </p>
                </div>
                <button
                  onClick={() => handleUnassignUser(assignee.userId)}
                  className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded-lg transition-all"
                >
                  <X className="w-3.5 h-3.5 text-red-600" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assign Button & Dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-sm text-gray-600 hover:text-blue-600 disabled:opacity-50"
        >
          <UserPlus className="w-4 h-4" />
          <span>Assign to someone</span>
        </button>

        <AnimatePresence>
          {showDropdown && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowDropdown(false)}
              />

              {/* Dropdown */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-64 overflow-auto"
              >
                {availableMembers.length === 0 ? (
                  <div className="p-4 text-center">
                    <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-gray-500">
                      All team members are already assigned
                    </p>
                  </div>
                ) : (
                  <div className="p-2">
                    {availableMembers.map((member) => (
                      <button
                        key={member.userId}
                        onClick={() => handleAssignUser(member.userId)}
                        disabled={isLoading}
                        className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors text-left disabled:opacity-50"
                      >
                        <div
                          className={`w-8 h-8 rounded-full ${getColorForUser(
                            member.userId
                          )} flex items-center justify-center flex-shrink-0`}
                        >
                          <span className="text-white text-xs">
                            {getInitials(member.fullname || member.username)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 truncate">
                            {member.fullname || member.username}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {member.email}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}