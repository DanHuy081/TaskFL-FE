// Permission Types - Hệ thống phân quyền tập trung vào Task Management

export interface MemberPermissions {
  userId: string;
  teamId: string;
  
  // ✅ CHỈ GIỮ 9 QUYỀN VỀ TASK MANAGEMENT
  canCreateTasks: boolean;
  canEditTasks: boolean;
  canDeleteTasks: boolean;
  canSetTaskDueDate: boolean; // Đổi tên cho khớp backend
  canChangeTaskPriority: boolean; // Đổi tên cho khớp backend
  canChangeTaskStatus: boolean; // Đổi tên cho khớp backend (kéo thả)
  canAssignTasks: boolean;
  canAddComments: boolean; // Đổi tên cho khớp backend
  canUploadAttachments: boolean; // Đổi tên cho khớp backend
}

export const DEFAULT_OWNER_PERMISSIONS: Omit<MemberPermissions, 'userId' | 'teamId'> = {
  canCreateTasks: true,
  canEditTasks: true,
  canDeleteTasks: true,
  canSetTaskDueDate: true,
  canChangeTaskPriority: true,
  canChangeTaskStatus: true,
  canAssignTasks: true,
  canAddComments: true,
  canUploadAttachments: true,
};

export const DEFAULT_MEMBER_PERMISSIONS: Omit<MemberPermissions, 'userId' | 'teamId'> = {
  canCreateTasks: false,
  canEditTasks: false,
  canDeleteTasks: false,
  canSetTaskDueDate: false,
  canChangeTaskPriority: false,
  canChangeTaskStatus: true, // ✅ Member mặc định được kéo thả
  canAssignTasks: false,
  canAddComments: true, // ✅ Member mặc định được comment
  canUploadAttachments: true, // ✅ Member mặc định được upload
};

export interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  permissions: (keyof Omit<MemberPermissions, 'userId' | 'teamId'>)[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: 'tasks',
    name: 'Task Management',
    description: 'Quản lý tasks',
    permissions: [
      'canCreateTasks',
      'canEditTasks',
      'canDeleteTasks',
      'canSetTaskDueDate',
      'canChangeTaskPriority',
      'canChangeTaskStatus',
      'canAssignTasks',
      'canAddComments',
      'canUploadAttachments',
    ],
  },
];

export const PERMISSION_LABELS: Record<keyof Omit<MemberPermissions, 'userId' | 'teamId'>, string> = {
  canCreateTasks: 'Tạo tasks',
  canEditTasks: 'Sửa tasks',
  canDeleteTasks: 'Xóa tasks',
  canSetTaskDueDate: 'Sửa ngày tháng',
  canChangeTaskPriority: 'Đổi priority',
  canChangeTaskStatus: 'Đổi status (kéo thả)',
  canAssignTasks: 'Assign tasks',
  canAddComments: 'Bình luận',
  canUploadAttachments: 'Upload files',
};
