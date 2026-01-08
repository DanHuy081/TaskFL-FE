import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Shield,
  Lock,
  Unlock,
  Save,
  RotateCcw,
  CheckCircle,
  Circle,
  Crown,
  User,
  ChevronDown,
  ChevronUp,
  Check,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import {
  MemberPermissions,
  DEFAULT_OWNER_PERMISSIONS,
  DEFAULT_MEMBER_PERMISSIONS,
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
} from "../types/permissions";

interface MemberPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: {
    userId: string;
    username: string;
    email: string;
    fullname: string;
    role: string;
  };
  teamId: string;
  currentUserId: string;
  onPermissionsUpdated: () => void;
}

export function MemberPermissionsModal({
  isOpen,
  onClose,
  member,
  teamId,
  currentUserId,
  onPermissionsUpdated,
}: MemberPermissionsModalProps) {
  const [permissions, setPermissions] = useState<Omit<MemberPermissions, "userId" | "teamId">>(
    DEFAULT_MEMBER_PERMISSIONS
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalPermissions, setOriginalPermissions] = useState<Omit<MemberPermissions, "userId" | "teamId">>(
    DEFAULT_MEMBER_PERMISSIONS
  );
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["tasks"]));

  const isOwner = member.role.toLowerCase() === "owner";
  const isCurrentUser = member.userId === currentUserId;

  useEffect(() => {
    if (isOpen && member.userId) {
      fetchPermissions();
    }
  }, [isOpen, member.userId, teamId]);

  const fetchPermissions = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/${teamId}/${member.userId}/permissions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        // 🔥 FIX: Backend chỉ trả về {userId, teamId, role} → Merge với defaults
        const defaultPerms = isOwner ? DEFAULT_OWNER_PERMISSIONS : DEFAULT_MEMBER_PERMISSIONS;
        const mergedPermissions = {
          ...defaultPerms,
          ...data, // Backend data sẽ override defaults nếu có
        };
        
        setPermissions(mergedPermissions);
        setOriginalPermissions(mergedPermissions);
      } else {
        const errorText = await response.text();
        console.error("❌ [FETCH PERMISSIONS] Failed:", response.status, errorText);
        const defaultPerms = isOwner ? DEFAULT_OWNER_PERMISSIONS : DEFAULT_MEMBER_PERMISSIONS;
        setPermissions(defaultPerms);
        setOriginalPermissions(defaultPerms);
      }
    } catch (error) {
      console.error("❌ Error fetching permissions:", error);
      const defaultPerms = isOwner ? DEFAULT_OWNER_PERMISSIONS : DEFAULT_MEMBER_PERMISSIONS;
      setPermissions(defaultPerms);
      setOriginalPermissions(defaultPerms);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePermission = (key: keyof Omit<MemberPermissions, "userId" | "teamId">) => {
    if (isOwner) {
      toast.warning("Không thể thay đổi quyền của Owner");
      return;
    }

    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      
      // ✅ CHỈ GỬI 9 PERMISSIONS CHO BACKEND
      const payload = {
        userId: member.userId,
        teamId: teamId,
        canCreateTasks: permissions.canCreateTasks,
        canEditTasks: permissions.canEditTasks,
        canDeleteTasks: permissions.canDeleteTasks,
        canSetTaskDueDate: permissions.canSetTaskDueDate,
        canChangeTaskPriority: permissions.canChangeTaskPriority,
        canChangeTaskStatus: permissions.canChangeTaskStatus,
        canAssignTasks: permissions.canAssignTasks,
        canAddComments: permissions.canAddComments,
        canUploadAttachments: permissions.canUploadAttachments,
      };
      
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/${teamId}/${member.userId}/permissions`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        const responseData = await response.text();
        
        toast.success(`Đã cập nhật quyền cho ${member.fullname}`);
        setOriginalPermissions(permissions);
        setHasChanges(false);
        
        // ⏱️ Delay nhỏ trước khi refetch để đảm bảo backend đã lưu xong
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 🔄 Refetch permissions để verify
        await fetchPermissions();
        
        onPermissionsUpdated();
        
        // ⏱️ Delay trước khi close để user thấy kết quả
        await new Promise(resolve => setTimeout(resolve, 500));
        onClose();
      } else {
        const errorText = await response.text();
        console.error("❌ [SAVE PERMISSIONS] Backend error:", response.status, errorText);
        toast.error(errorText || "Không thể cập nhật quyền");
      }
    } catch (error) {
      console.error("❌ [SAVE PERMISSIONS] Exception:", error);
      toast.error("Đã xảy ra lỗi khi lưu quyền");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setPermissions(originalPermissions);
    setHasChanges(false);
  };

  const handleSetDefaultMember = () => {
    setPermissions(DEFAULT_MEMBER_PERMISSIONS);
    setHasChanges(true);
    toast.info("Đã reset về quyền mặc định của Member");
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end md:items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="bg-white w-full md:max-w-3xl md:rounded-2xl rounded-t-3xl shadow-2xl max-h-[95vh] md:max-h-[90vh] flex flex-col"
      >
        {/* Mobile Drag Handle */}
        <div className="md:hidden pt-2 pb-1 flex justify-center">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
        </div>

        {/* Header - Compact on Mobile */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200">
          <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
            <div className="w-10 h-10 md:w-14 md:h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
              <Shield className="w-5 h-5 md:w-7 md:h-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-base md:text-lg text-gray-900 flex items-center gap-1.5 md:gap-2 truncate">
                <span className="truncate">Quản lý quyền</span>
                {isOwner && <Crown className="w-4 h-4 md:w-5 md:h-5 text-yellow-500 flex-shrink-0" />}
              </h2>
              <div className="flex items-center gap-1.5 text-xs md:text-sm mt-0.5 md:mt-1">
                <User className="w-3 h-3 md:w-4 md:h-4 text-gray-400 flex-shrink-0" />
                <span className="text-gray-600 truncate">{member.fullname}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : isOwner ? (
            <div className="text-center py-8 md:py-12">
              <Crown className="w-12 h-12 md:w-16 md:h-16 text-yellow-500 mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg text-gray-900 mb-2">Owner có toàn quyền</h3>
              <p className="text-sm text-gray-600 px-4">
                Owner tự động có tất cả quyền hạn và không thể thay đổi
              </p>
            </div>
          ) : (
            <div className="space-y-3 md:space-y-4">
              {/* Quick Actions - Mobile Optimized */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 md:p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="flex items-center gap-2 text-xs md:text-sm text-blue-700">
                  <Shield className="w-4 h-4 flex-shrink-0" />
                  <span>Quick Actions:</span>
                </div>
                <button
                  onClick={handleSetDefaultMember}
                  disabled={isCurrentUser}
                  className="px-3 py-2 bg-blue-600 text-white text-xs md:text-sm rounded-lg hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reset về Member mặc định
                </button>
              </div>

              {/* Permission Groups - Collapsible on Mobile */}
              {PERMISSION_GROUPS.map((group) => {
                const isExpanded = expandedGroups.has(group.id);
                const enabledCount = group.permissions.filter((p) => permissions[p]).length;
                
                return (
                  <div key={group.id} className="border border-gray-200 rounded-xl overflow-hidden">
                    {/* Group Header - Touch-friendly */}
                    <button
                      onClick={() => toggleGroup(group.id)}
                      className="w-full bg-gradient-to-r from-gray-50 to-gray-100 px-4 md:px-5 py-3 md:py-3.5 border-b border-gray-200 flex items-center justify-between hover:from-gray-100 hover:to-gray-150 active:scale-[0.99] transition-all"
                    >
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm md:text-base text-gray-900">{group.name}</h3>
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                            {enabledCount}/{group.permissions.length}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-0.5 hidden md:block">{group.description}</p>
                      </div>
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex-shrink-0"
                      >
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      </motion.div>
                    </button>

                    {/* Permissions List - Collapsible */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-3 md:p-5 space-y-2 md:space-y-3 bg-white">
                            {group.permissions.map((permKey) => {
                              const isEnabled = permissions[permKey];
                              return (
                                <div
                                  key={permKey}
                                  className="flex items-center justify-between p-3 md:p-3 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors touch-manipulation"
                                >
                                  <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
                                    {isEnabled ? (
                                      <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0" />
                                    ) : (
                                      <Circle className="w-4 h-4 md:w-5 md:h-5 text-gray-300 flex-shrink-0" />
                                    )}
                                    <span className="text-xs md:text-sm text-gray-700 truncate">
                                      {PERMISSION_LABELS[permKey]}
                                    </span>
                                  </div>
                                  {/* Touch-friendly Toggle */}
                                  <button
                                    onClick={() => handleTogglePermission(permKey)}
                                    disabled={isCurrentUser}
                                    className={`relative w-14 h-7 md:w-12 md:h-6 rounded-full transition-all flex-shrink-0 ${
                                      isEnabled ? "bg-green-500" : "bg-gray-300"
                                    } ${
                                      isCurrentUser ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95"
                                    }`}
                                  >
                                    <motion.div
                                      layout
                                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                      className={`absolute top-0.5 md:top-1 w-6 h-6 md:w-4 md:h-4 bg-white rounded-full shadow-md flex items-center justify-center ${
                                        isEnabled ? "left-7 md:left-7" : "left-0.5 md:left-1"
                                      }`}
                                    >
                                      {isEnabled ? (
                                        <Check className="w-3 h-3 md:w-2.5 md:h-2.5 text-green-600" />
                                      ) : (
                                        <X className="w-3 h-3 md:w-2.5 md:h-2.5 text-gray-400" />
                                      )}
                                    </motion.div>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Warning - Mobile Optimized */}
              {isCurrentUser && (
                <div className="flex items-start gap-3 p-3 md:p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <Shield className="w-4 h-4 md:w-5 md:h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs md:text-sm text-yellow-700">
                    Bạn không thể thay đổi quyền của chính mình
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer - Sticky Bottom, Mobile Optimized */}
        {!isOwner && (
          <div className="p-4 md:p-6 border-t border-gray-200 bg-gray-50 space-y-3">
            {/* Has Changes Indicator */}
            {hasChanges && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2 text-xs md:text-sm text-orange-600"
              >
                <Circle className="w-2 h-2 fill-orange-600 animate-pulse" />
                <span>Có thay đổi chưa lưu</span>
              </motion.div>
            )}

            {/* Action Buttons - Mobile Full Width */}
            <div className="flex flex-col sm:flex-row items-stretch gap-2 md:gap-3">
              {hasChanges && (
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 px-4 py-3 md:py-2.5 text-sm md:text-base text-gray-700 bg-white hover:bg-gray-100 active:bg-gray-200 rounded-lg border border-gray-300 transition-all touch-manipulation"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Hoàn tác</span>
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={!hasChanges || isSaving || isCurrentUser}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 text-sm md:text-base bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 shadow-lg touch-manipulation"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}