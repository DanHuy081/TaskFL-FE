// Permission Utils - Xử lý phân quyền cho team members

export interface TeamMember {
  userId: string;
  username: string;
  email: string;
  fullname: string;
  role: string; // "Owner" hoặc "Member"
}

export interface PermissionCheckResult {
  canEdit: boolean;
  canDelete: boolean;
  canChangeName: boolean;
  canChangeDates: boolean;
  canChangeStatus: boolean;
  canChangePriority: boolean;
  canAssignTasks: boolean;
  canUploadFiles: boolean;
  canComment: boolean;
  canDragDrop: boolean;
  canCreateTasks: boolean;
  role: string;
}

// ✅ Backend Permission Response Structure (9 QUYỀN CHỈ VỀ TASK)
interface BackendPermissions {
  canCreateTasks: boolean;
  canEditTasks: boolean;
  canDeleteTasks: boolean;
  canSetTaskDueDate: boolean;
  canChangeTaskPriority: boolean;
  canChangeTaskStatus: boolean;
  canAssignTasks: boolean;
  canAddComments: boolean;
  canUploadAttachments: boolean;
}

/**
 * Kiểm tra quyền của user trong team từ BACKEND API
 * @param teamId - ID của team
 * @param userId - ID của user cần kiểm tra (lấy từ localStorage nếu không truyền)
 * @returns PermissionCheckResult object chứa tất cả permissions
 */
export async function checkUserPermissions(
  teamId: string,
  userId?: string
): Promise<PermissionCheckResult> {
  try {
    const currentUserId = userId || localStorage.getItem("userId");
    if (!currentUserId) {
      return getDefaultDeniedPermissions();
    }

    const token = localStorage.getItem("token");
    
    // ✅ FETCH ROLE TỪ TEAM MEMBERS API TRƯỚC
    const membersResponse = await fetch(
      `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/team/${teamId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      }
    );
    
    if (!membersResponse.ok) {
      console.error("❌ Failed to fetch team members");
      return getDefaultDeniedPermissions();
    }

    const members = await membersResponse.json();
    const currentMember = members.find((m: any) => m.userId === currentUserId);
    
    if (!currentMember) {
      console.warn("⚠️ User is not a member of this team");
      return getDefaultDeniedPermissions();
    }

    const role = currentMember.role || "Member";
    const isOwner = role.toLowerCase() === "owner";

    // ✅ OWNER luôn có FULL QUYỀN (không cần gọi API)
    if (isOwner) {
      console.log("👑 [PERMISSIONS] Owner detected - granting full permissions");
      return {
        canEdit: true,
        canDelete: true,
        canChangeName: true,
        canChangeDates: true,
        canChangeStatus: true,
        canChangePriority: true,
        canAssignTasks: true,
        canUploadFiles: true,
        canComment: true,
        canDragDrop: true,
        canCreateTasks: true,
        role: "Owner",
      };
    }

    // ✅ MEMBER: Thử lấy permissions từ backend
    try {
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/${teamId}/${currentUserId}/permissions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const backendPerms: any = await response.json();
        
        console.log("✅ [PERMISSIONS] Member permissions from backend:", backendPerms);
        
        // 🔍 Kiểm tra xem backend có trả về permissions hay chỉ {userId, teamId, role}
        const hasPermissions = Object.keys(backendPerms).some(key => 
          key !== 'userId' && key !== 'teamId' && key !== 'role'
        );
        
        if (!hasPermissions) {
          console.warn("⚠️ [PERMISSIONS] Backend chỉ trả về {userId, teamId, role}, không có permissions!");
          console.warn("⚠️ [PERMISSIONS] Sẽ dùng fallback permissions");
        } else {
          // ✅ MAP BACKEND PERMISSIONS → FRONTEND PERMISSIONS
          return {
            canEdit: backendPerms.canEditTasks || false,
            canDelete: backendPerms.canDeleteTasks || false,
            canChangeName: backendPerms.canEditTasks || false,
            canChangeDates: backendPerms.canSetTaskDueDate || false,
            canChangeStatus: backendPerms.canChangeTaskStatus !== undefined ? backendPerms.canChangeTaskStatus : true,
            canChangePriority: backendPerms.canChangeTaskPriority || false,
            canAssignTasks: backendPerms.canAssignTasks || false,
            canUploadFiles: backendPerms.canUploadAttachments !== undefined ? backendPerms.canUploadAttachments : true,
            canComment: backendPerms.canAddComments !== undefined ? backendPerms.canAddComments : true,
            canDragDrop: backendPerms.canChangeTaskStatus !== undefined ? backendPerms.canChangeTaskStatus : true,
            canCreateTasks: backendPerms.canCreateTasks || false,
            role: "Member",
          };
        }
      } else {
        console.warn("⚠️ Backend permissions API failed, using default Member permissions");
      }
    } catch (apiError) {
      console.warn("⚠️ Error fetching backend permissions:", apiError);
    }

    // ✅ FALLBACK: Member với quyền mặc định (drag & drop, comment, upload)
    console.log("📋 [PERMISSIONS] Using default Member permissions");
    return {
      canEdit: false,
      canDelete: false,
      canChangeName: false,
      canChangeDates: false,
      canChangeStatus: true,
      canChangePriority: false,
      canAssignTasks: false,
      canUploadFiles: true,
      canComment: true,
      canDragDrop: true,
      canCreateTasks: false,
      role: "Member",
    };
  } catch (error) {
    console.error("❌ Error checking permissions:", error);
    return getDefaultDeniedPermissions();
  }
}

/**
 * Lấy permissions mặc định khi không thể xác định role
 */
function getDefaultDeniedPermissions(): PermissionCheckResult {
  return {
    canEdit: false,
    canDelete: false,
    canChangeName: false,
    canChangeDates: false,
    canChangeStatus: false,
    canChangePriority: false,
    canAssignTasks: false,
    canUploadFiles: false,
    canComment: false,
    canDragDrop: false,
    canCreateTasks: false,
    role: "Unknown",
  };
}

/**
 * Hook để sử dụng permissions trong React component
 * Sử dụng: const permissions = usePermissions(teamId);
 */
import { useState, useEffect } from "react";

export function usePermissions(teamId: string | undefined) {
  const [permissions, setPermissions] = useState<PermissionCheckResult>(
    getDefaultDeniedPermissions()
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!teamId) {
      setPermissions(getDefaultDeniedPermissions());
      setIsLoading(false);
      return;
    }

    const fetchPermissions = async () => {
      setIsLoading(true);
      const result = await checkUserPermissions(teamId);
      setPermissions(result);
      setIsLoading(false);
      console.log("✅ [PERMISSIONS] Loaded for team:", teamId, result);
    };

    fetchPermissions();
  }, [teamId]);

  return { permissions, isLoading };
}