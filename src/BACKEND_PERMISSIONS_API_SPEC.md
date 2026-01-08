# 🔐 BACKEND API SPECIFICATION - MEMBER PERMISSIONS SYSTEM

## 📋 Overview
Hệ thống phân quyền linh hoạt cho phép **Owner** tùy chỉnh quyền hạn của từng **Member** trong team.

---

## 🗄️ Database Schema

### Table: `MemberPermissions`

```sql
CREATE TABLE MemberPermissions (
    PermissionId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId NVARCHAR(450) NOT NULL,
    TeamId NVARCHAR(450) NOT NULL,
    
    -- Task Permissions
    CanCreateTasks BIT NOT NULL DEFAULT 1,
    CanEditTasks BIT NOT NULL DEFAULT 0,
    CanDeleteTasks BIT NOT NULL DEFAULT 0,
    CanChangeDates BIT NOT NULL DEFAULT 0,
    CanChangePriority BIT NOT NULL DEFAULT 0,
    CanChangeStatus BIT NOT NULL DEFAULT 1,
    CanAssignTasks BIT NOT NULL DEFAULT 0,
    
    -- Space & List Permissions
    CanCreateSpaces BIT NOT NULL DEFAULT 0,
    CanEditSpaces BIT NOT NULL DEFAULT 0,
    CanDeleteSpaces BIT NOT NULL DEFAULT 0,
    CanCreateLists BIT NOT NULL DEFAULT 0,
    CanEditLists BIT NOT NULL DEFAULT 0,
    CanDeleteLists BIT NOT NULL DEFAULT 0,
    
    -- File & Comment Permissions
    CanUploadFiles BIT NOT NULL DEFAULT 1,
    CanDeleteFiles BIT NOT NULL DEFAULT 0,
    CanComment BIT NOT NULL DEFAULT 1,
    CanDeleteComments BIT NOT NULL DEFAULT 0,
    
    -- Team Permissions
    CanInviteMembers BIT NOT NULL DEFAULT 0,
    CanRemoveMembers BIT NOT NULL DEFAULT 0,
    CanManagePermissions BIT NOT NULL DEFAULT 0,
    
    -- Checklist Permissions
    CanCreateChecklists BIT NOT NULL DEFAULT 1,
    CanEditChecklists BIT NOT NULL DEFAULT 0,
    CanDeleteChecklists BIT NOT NULL DEFAULT 0,
    
    DateCreated DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    DateUpdated DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    
    FOREIGN KEY (UserId) REFERENCES AspNetUsers(Id) ON DELETE CASCADE,
    FOREIGN KEY (TeamId) REFERENCES Teams(TeamId) ON DELETE CASCADE,
    CONSTRAINT UQ_MemberPermissions UNIQUE (UserId, TeamId)
);

CREATE INDEX IX_MemberPermissions_UserId ON MemberPermissions(UserId);
CREATE INDEX IX_MemberPermissions_TeamId ON MemberPermissions(TeamId);
```

---

## 📡 API Endpoints

### 1. **GET /api/TeamMembers/{teamId}/{userId}/permissions**
**Lấy permissions của một member**

#### Request
```http
GET /api/TeamMembers/{teamId}/{userId}/permissions
Authorization: Bearer {token}
```

#### Response Success (200)
```json
{
  "userId": "user-123",
  "teamId": "team-456",
  "canCreateTasks": true,
  "canEditTasks": false,
  "canDeleteTasks": false,
  "canChangeDates": false,
  "canChangePriority": false,
  "canChangeStatus": true,
  "canAssignTasks": false,
  "canCreateSpaces": false,
  "canEditSpaces": false,
  "canDeleteSpaces": false,
  "canCreateLists": false,
  "canEditLists": false,
  "canDeleteLists": false,
  "canUploadFiles": true,
  "canDeleteFiles": false,
  "canComment": true,
  "canDeleteComments": false,
  "canInviteMembers": false,
  "canRemoveMembers": false,
  "canManagePermissions": false,
  "canCreateChecklists": true,
  "canEditChecklists": false,
  "canDeleteChecklists": false
}
```

#### Response Not Found (404)
```json
{
  "message": "Member permissions not found. Using default permissions."
}
```

#### C# Implementation
```csharp
[Authorize]
[HttpGet("{teamId}/{userId}/permissions")]
public async Task<IActionResult> GetMemberPermissions(string teamId, string userId)
{
    // Verify user is Owner or Admin
    var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    var member = await _context.TeamMembers
        .FirstOrDefaultAsync(tm => tm.TeamId == teamId && tm.UserId == currentUserId);
    
    if (member == null || (member.Role != "Owner" && !User.IsInRole("Admin")))
    {
        return Forbid();
    }

    // Get custom permissions or return defaults
    var permissions = await _context.MemberPermissions
        .FirstOrDefaultAsync(mp => mp.TeamId == teamId && mp.UserId == userId);
    
    if (permissions == null)
    {
        // Return default Member permissions
        return Ok(GetDefaultMemberPermissions(userId, teamId));
    }
    
    return Ok(permissions);
}

private object GetDefaultMemberPermissions(string userId, string teamId)
{
    return new
    {
        userId = userId,
        teamId = teamId,
        canCreateTasks = true,
        canEditTasks = false,
        canDeleteTasks = false,
        canChangeDates = false,
        canChangePriority = false,
        canChangeStatus = true,
        canAssignTasks = false,
        canCreateSpaces = false,
        canEditSpaces = false,
        canDeleteSpaces = false,
        canCreateLists = false,
        canEditLists = false,
        canDeleteLists = false,
        canUploadFiles = true,
        canDeleteFiles = false,
        canComment = true,
        canDeleteComments = false,
        canInviteMembers = false,
        canRemoveMembers = false,
        canManagePermissions = false,
        canCreateChecklists = true,
        canEditChecklists = false,
        canDeleteChecklists = false
    };
}
```

---

### 2. **PUT /api/TeamMembers/{teamId}/{userId}/permissions**
**Cập nhật permissions của một member (chỉ Owner)**

#### Request
```http
PUT /api/TeamMembers/{teamId}/{userId}/permissions
Authorization: Bearer {token}
Content-Type: application/json
```

#### Request Body
```json
{
  "userId": "user-123",
  "teamId": "team-456",
  "canCreateTasks": true,
  "canEditTasks": true,
  "canDeleteTasks": false,
  "canChangeDates": true,
  "canChangePriority": true,
  "canChangeStatus": true,
  "canAssignTasks": true,
  "canCreateSpaces": false,
  "canEditSpaces": false,
  "canDeleteSpaces": false,
  "canCreateLists": false,
  "canEditLists": false,
  "canDeleteLists": false,
  "canUploadFiles": true,
  "canDeleteFiles": false,
  "canComment": true,
  "canDeleteComments": false,
  "canInviteMembers": false,
  "canRemoveMembers": false,
  "canManagePermissions": false,
  "canCreateChecklists": true,
  "canEditChecklists": true,
  "canDeleteChecklists": false
}
```

#### Response Success (200)
```json
{
  "message": "Permissions updated successfully"
}
```

#### Response Forbidden (403)
```json
{
  "message": "Only team owner can manage permissions"
}
```

#### C# Implementation
```csharp
[Authorize]
[HttpPut("{teamId}/{userId}/permissions")]
public async Task<IActionResult> UpdateMemberPermissions(
    string teamId, 
    string userId, 
    [FromBody] MemberPermissionsDto dto)
{
    // Verify current user is Owner
    var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    var currentMember = await _context.TeamMembers
        .FirstOrDefaultAsync(tm => tm.TeamId == teamId && tm.UserId == currentUserId);
    
    if (currentMember == null || currentMember.Role != "Owner")
    {
        return Forbid("Only team owner can manage permissions");
    }

    // Verify target user is a member
    var targetMember = await _context.TeamMembers
        .FirstOrDefaultAsync(tm => tm.TeamId == teamId && tm.UserId == userId);
    
    if (targetMember == null)
    {
        return NotFound("Member not found in this team");
    }

    // Cannot change Owner's permissions
    if (targetMember.Role == "Owner")
    {
        return BadRequest("Cannot modify owner's permissions");
    }

    // Find or create permissions record
    var permissions = await _context.MemberPermissions
        .FirstOrDefaultAsync(mp => mp.TeamId == teamId && mp.UserId == userId);
    
    if (permissions == null)
    {
        permissions = new MemberPermissions
        {
            UserId = userId,
            TeamId = teamId
        };
        _context.MemberPermissions.Add(permissions);
    }

    // Update permissions
    permissions.CanCreateTasks = dto.CanCreateTasks;
    permissions.CanEditTasks = dto.CanEditTasks;
    permissions.CanDeleteTasks = dto.CanDeleteTasks;
    permissions.CanChangeDates = dto.CanChangeDates;
    permissions.CanChangePriority = dto.CanChangePriority;
    permissions.CanChangeStatus = dto.CanChangeStatus;
    permissions.CanAssignTasks = dto.CanAssignTasks;
    permissions.CanCreateSpaces = dto.CanCreateSpaces;
    permissions.CanEditSpaces = dto.CanEditSpaces;
    permissions.CanDeleteSpaces = dto.CanDeleteSpaces;
    permissions.CanCreateLists = dto.CanCreateLists;
    permissions.CanEditLists = dto.CanEditLists;
    permissions.CanDeleteLists = dto.CanDeleteLists;
    permissions.CanUploadFiles = dto.CanUploadFiles;
    permissions.CanDeleteFiles = dto.CanDeleteFiles;
    permissions.CanComment = dto.CanComment;
    permissions.CanDeleteComments = dto.CanDeleteComments;
    permissions.CanInviteMembers = dto.CanInviteMembers;
    permissions.CanRemoveMembers = dto.CanRemoveMembers;
    permissions.CanManagePermissions = dto.CanManagePermissions;
    permissions.CanCreateChecklists = dto.CanCreateChecklists;
    permissions.CanEditChecklists = dto.CanEditChecklists;
    permissions.CanDeleteChecklists = dto.CanDeleteChecklists;
    permissions.DateUpdated = DateTime.UtcNow;

    await _context.SaveChangesAsync();

    return Ok(new { message = "Permissions updated successfully" });
}
```

---

## 📦 DTOs

### MemberPermissionsDto.cs
```csharp
public class MemberPermissionsDto
{
    public string UserId { get; set; }
    public string TeamId { get; set; }
    
    // Task Permissions
    public bool CanCreateTasks { get; set; }
    public bool CanEditTasks { get; set; }
    public bool CanDeleteTasks { get; set; }
    public bool CanChangeDates { get; set; }
    public bool CanChangePriority { get; set; }
    public bool CanChangeStatus { get; set; }
    public bool CanAssignTasks { get; set; }
    
    // Space & List Permissions
    public bool CanCreateSpaces { get; set; }
    public bool CanEditSpaces { get; set; }
    public bool CanDeleteSpaces { get; set; }
    public bool CanCreateLists { get; set; }
    public bool CanEditLists { get; set; }
    public bool CanDeleteLists { get; set; }
    
    // File & Comment Permissions
    public bool CanUploadFiles { get; set; }
    public bool CanDeleteFiles { get; set; }
    public bool CanComment { get; set; }
    public bool CanDeleteComments { get; set; }
    
    // Team Permissions
    public bool CanInviteMembers { get; set; }
    public bool CanRemoveMembers { get; set; }
    public bool CanManagePermissions { get; set; }
    
    // Checklist Permissions
    public bool CanCreateChecklists { get; set; }
    public bool CanEditChecklists { get; set; }
    public bool CanDeleteChecklists { get; set; }
}
```

---

## 🔒 Permission Enforcement

### Middleware/Helper để check permissions
```csharp
public class PermissionService
{
    private readonly ApplicationDbContext _context;
    
    public async Task<MemberPermissions> GetPermissions(string userId, string teamId)
    {
        // Get team member
        var member = await _context.TeamMembers
            .FirstOrDefaultAsync(tm => tm.TeamId == teamId && tm.UserId == userId);
        
        if (member == null)
            throw new UnauthorizedAccessException("User is not a member of this team");
        
        // Owner has all permissions
        if (member.Role == "Owner")
        {
            return GetOwnerPermissions(userId, teamId);
        }
        
        // Get custom permissions or defaults
        var permissions = await _context.MemberPermissions
            .FirstOrDefaultAsync(mp => mp.TeamId == teamId && mp.UserId == userId);
        
        return permissions ?? GetDefaultPermissions(userId, teamId);
    }
    
    public async Task<bool> CanEditTask(string userId, string teamId)
    {
        var perms = await GetPermissions(userId, teamId);
        return perms.CanEditTasks;
    }
    
    // ... other permission check methods
}
```

### Sử dụng trong Controller
```csharp
[Authorize]
[HttpPut("api/Tasks/{taskId}")]
public async Task<IActionResult> UpdateTask(string taskId, [FromBody] TaskDto dto)
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    var task = await _context.Tasks.FindAsync(taskId);
    
    if (task == null)
        return NotFound();
    
    // Get teamId from task's list
    var list = await _context.Lists
        .Include(l => l.Space)
        .FirstOrDefaultAsync(l => l.ListId == task.ListId);
    
    var teamId = list?.Space?.TeamId;
    
    // Check permissions
    var canEdit = await _permissionService.CanEditTask(userId, teamId);
    if (!canEdit)
    {
        return Forbid("You don't have permission to edit tasks");
    }
    
    // Proceed with update...
}
```

---

## ✅ Testing Checklist

- [ ] Owner có thể xem permissions của member
- [ ] Owner có thể update permissions của member
- [ ] Member không thể update permissions
- [ ] Không thể update permissions của Owner
- [ ] Default permissions được áp dụng cho member mới
- [ ] Permissions được enforce ở tất cả endpoints liên quan
- [ ] API trả về 403 Forbidden khi member không có quyền

---

## 🎯 Frontend Integration

Frontend đã được implement với:
- ✅ `/types/permissions.ts` - Type definitions
- ✅ `/components/MemberPermissionsModal.tsx` - UI để manage permissions
- ✅ `/components/TeamMembersPanel.tsx` - Integration vào team management

Frontend sẽ gọi API theo flow:
1. **Owner** click "Manage Permissions" trên member
2. Modal fetch permissions từ `GET /api/TeamMembers/{teamId}/{userId}/permissions`
3. Owner toggle các quyền
4. Click "Save" → `PUT /api/TeamMembers/{teamId}/{userId}/permissions`
5. Permissions được apply ngay lập tức
