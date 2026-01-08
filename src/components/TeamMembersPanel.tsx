import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  UserPlus,
  X,
  Trash2,
  Mail,
  Crown,
  MoreVertical,
  Check,
  Shield,
  Settings,
  LogOut,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { MemberPermissionsModal } from "./MemberPermissionsModal";

interface TeamMember {
  userId: string;
  username: string;
  email: string;
  fullname: string;
  role: string;
  dateJoined: string;
}

interface TeamMembersPanelProps {
  teamId: string;
  currentUserId: string;
  onLeaveTeam?: () => void;
}

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamId: string;
  onMemberAdded: () => void;
}

interface LeaveTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamId: string;
  onLeaveSuccess: () => void;
}

function LeaveTeamModal({
  isOpen,
  onClose,
  teamId,
  onLeaveSuccess,
}: LeaveTeamModalProps) {
  const [isLeaving, setIsLeaving] = useState(false);

  const handleLeave = async () => {
    setIsLeaving(true);
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/${teamId}/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        toast.success("Bạn đã rời khỏi team thành công");
        onLeaveSuccess();
        onClose();
      } else {
        const errorText = await response.text();
        toast.error(errorText || "Không thể rời khỏi team");
      }
    } catch (error) {
      console.error("Error leaving team:", error);
      toast.error("Đã xảy ra lỗi khi rời team");
    } finally {
      setIsLeaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-gray-900">Rời khỏi Team</h2>
              <p className="text-xs text-gray-500">Xác nhận hành động</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-800 mb-2">
                  Bạn có chắc muốn rời khỏi team này?
                </p>
                <ul className="text-xs text-red-700 space-y-1 list-disc list-inside">
                  <li>Bạn sẽ mất quyền truy cập vào tất cả spaces và tasks</li>
                  <li>Không thể hoàn tác hành động này</li>
                  <li>Cần được mời lại để tham gia team</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLeaving}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              onClick={handleLeave}
              disabled={isLeaving}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
            >
              {isLeaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4" />
                  <span>Rời Team</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function InviteMemberModal({
  isOpen,
  onClose,
  teamId,
  onMemberAdded,
}: InviteMemberModalProps) {
  const [email, setEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsInviting(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams/${teamId}/members`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      if (response.ok) {
        toast.success("Đã mời thành viên thành công!");
        setEmail("");
        onMemberAdded();
        onClose();
      } else {
        const errorText = await response.text();
        toast.error(errorText || "Không thể mời thành viên");
      }
    } catch (error) {
      console.error("Error inviting member:", error);
      toast.error("Đã xảy ra lỗi khi mời thành viên");
    } finally {
      setIsInviting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-gray-900">Mời thành viên</h2>
              <p className="text-xs text-gray-500">Thêm người vào team</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                required
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Nhập email của người bạn muốn mời vào team
            </p>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isInviting || !email.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isInviting ? "Đang mời..." : "Mời thành viên"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function TeamMembersPanel({
  teamId,
  currentUserId,
  onLeaveTeam,
}: TeamMembersPanelProps) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [activeMemberMenu, setActiveMemberMenu] = useState<string | null>(null);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  useEffect(() => {
    if (teamId) {
      fetchMembers();
    }
  }, [teamId]);

  const fetchMembers = async () => {
    setIsLoading(true);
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
        console.log("Team Members API Response:", data); // Debug log
        
        // Map API response to our TeamMember interface
        const mappedMembers: TeamMember[] = data.map((item: any) => ({
          userId: item.userId,
          username: item.userFLs?.username || "Unknown",
          email: item.userFLs?.email || "No email",
          fullname: item.userFLs?.fullName || item.userFLs?.username || "Unknown User",
          role: item.role || "Member",
          dateJoined: item.dateJoined,
        }));
        
        setMembers(mappedMembers);
      }
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error("Không thể tải danh sách thành viên");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm("Bạn có chắc muốn xóa thành viên này khỏi team?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/${teamId}/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        toast.success("Đã xóa thành viên khỏi team");
        fetchMembers();
      } else {
        toast.error("Không thể xóa thành viên");
      }
    } catch (error) {
      console.error("Error removing member:", error);
      toast.error("Đã xảy ra lỗi khi xóa thành viên");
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

  // Check if current user is owner
  const currentUserMember = members.find(m => m.userId === currentUserId);
  const isOwner = currentUserMember?.role === "Owner";

  return (
    <div className="bg-white rounded-b-xl border border-gray-200 border-t-0 p-4 md:p-6">
      {/* Header - Mobile Optimized */}
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Users className="w-4 h-4 md:w-5 md:h-5 text-purple-600" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm md:text-base text-gray-900 truncate">Team Members</h2>
            <p className="text-xs text-gray-500">{members.length} members</p>
          </div>
        </div>
        {/* Invite Button - CHỈ OWNER MỚI THẤY */}
        {isOwner && (
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-1.5 md:gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:scale-95 transition-all text-xs md:text-sm flex-shrink-0 touch-manipulation"
          >
            <UserPlus className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span className="hidden sm:inline">Invite</span>
            <span className="sm:hidden">+</span>
          </button>
        )}
      </div>

      {/* Members List */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-gray-500 mt-2">Loading members...</p>
        </div>
      ) : members.length === 0 ? (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 mb-2">No members yet</p>
          <p className="text-xs text-gray-400">Invite people to collaborate</p>
        </div>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <motion.div
              key={member.userId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              {/* Avatar */}
              <div
                className={`w-10 h-10 rounded-full ${getColorForUser(
                  member.userId
                )} flex items-center justify-center flex-shrink-0`}
              >
                <span className="text-white text-sm">
                  {getInitials(member.fullname || member.username)}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm text-gray-900 truncate">
                    {member.fullname || member.username}
                  </h3>
                  {member.role === "Owner" && (
                    <Crown className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0" />
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate">{member.email}</p>
              </div>

              {/* Role Badge */}
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-1 rounded-md text-xs ${
                    member.role === "Owner"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {member.role || "Member"}
                </span>

                {/* Actions - CHỈ OWNER MỚI THẤY */}
                {isOwner && member.userId !== currentUserId && member.role !== "Owner" && (
                  <div className="relative">
                    <button
                      onClick={() =>
                        setActiveMemberMenu(
                          activeMemberMenu === member.userId
                            ? null
                            : member.userId
                        )
                      }
                      className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>

                    <AnimatePresence>
                      {activeMemberMenu === member.userId && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -5 }}
                          className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => {
                              setSelectedMember(member);
                              setShowPermissionsModal(true);
                              setActiveMemberMenu(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span>Manage Permissions</span>
                          </button>
                          <button
                            onClick={() => {
                              handleRemoveMember(member.userId);
                              setActiveMemberMenu(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove Member</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Avatar Stack Preview (for compact view) */}
      {members.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 mb-3">Quick View</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex -space-x-2">
                {members.slice(0, 5).map((member) => (
                  <div
                    key={member.userId}
                    className={`w-8 h-8 rounded-full ${getColorForUser(
                      member.userId
                    )} flex items-center justify-center border-2 border-white shadow-sm`}
                    title={member.fullname || member.username}
                  >
                    <span className="text-white text-[10px]">
                      {getInitials(member.fullname || member.username)}
                    </span>
                  </div>
                ))}
                {members.length > 5 && (
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center border-2 border-white shadow-sm">
                    <span className="text-gray-600 text-[10px]">
                      +{members.length - 5}
                    </span>
                  </div>
                )}
              </div>
              <span className="text-xs text-gray-500 ml-3">
                {members.length} member{members.length !== 1 ? "s" : ""} in team
              </span>
            </div>

            {/* Leave Team Button (Only for non-owners) */}
            {!isOwner && (
              <button
                onClick={() => setShowLeaveModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-xs touch-manipulation"
                title="Rời khỏi team"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Leave Team</span>
              </button>
            )}
          </div>

          {/* Owner Warning */}
          {isOwner && (
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <Crown className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-yellow-800">
                  Bạn là Owner của team này. Để rời khỏi team, vui lòng chuyển quyền Owner cho thành viên khác trước.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Invite Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <InviteMemberModal
            isOpen={showInviteModal}
            onClose={() => setShowInviteModal(false)}
            teamId={teamId}
            onMemberAdded={fetchMembers}
          />
        )}
      </AnimatePresence>

      {/* Member Permissions Modal */}
      <AnimatePresence>
        {showPermissionsModal && selectedMember && (
          <MemberPermissionsModal
            isOpen={showPermissionsModal}
            onClose={() => setShowPermissionsModal(false)}
            teamId={teamId}
            member={selectedMember}
            currentUserId={currentUserId}
            onPermissionsUpdated={fetchMembers}
          />
        )}
      </AnimatePresence>

      {/* Leave Team Modal */}
      <AnimatePresence>
        {showLeaveModal && (
          <LeaveTeamModal
            isOpen={showLeaveModal}
            onClose={() => setShowLeaveModal(false)}
            teamId={teamId}
            onLeaveSuccess={() => {
              // Handle any additional logic after leaving the team
              if (onLeaveTeam) {
                onLeaveTeam();
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}