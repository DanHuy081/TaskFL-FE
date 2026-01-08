# 🔐 HƯỚNG DẪN CẬP NHẬT PERMISSIONS CHO TASKED ETAIL DRAWER

## ✅ ĐÃ HOÀN THÀNH
1. ✅ Tạo file `/utils/permissions.ts` với `usePermissions` hook
2. ✅ Import usePermissions vào TaskDetailDrawer
3. ✅ Khởi tạo `const { permissions } = usePermissions(teamId);`

## 📝 CẦN CẬP NHẬT MANUAL

### 1. Task Name Input (Dòng ~705)
```tsx
// TRƯỚC:
<input
  type="text"
  value={name}
  onChange={(e) => setName(e.target.value)}
  placeholder="Tên task..."
  className="w-full text-2xl px-0 py-2 border-0 focus:outline-none focus:ring-0 bg-transparent placeholder-gray-300"
  required
/>

// SAU:
<div className="relative">
  <input
    type="text"
    value={name}
    onChange={(e) => {
      if (permissions.canChangeName) {
        setName(e.target.value);
      } else {
        toast.error("⚠️ Bạn không có quyền đổi tên task");
      }
    }}
    placeholder="Tên task..."
    disabled={!permissions.canChangeName}
    className={`w-full text-2xl px-0 py-2 border-0 focus:outline-none focus:ring-0 bg-transparent placeholder-gray-300 ${
      !permissions.canChangeName ? "cursor-not-allowed opacity-60" : ""
    }`}
    required
  />
  {!permissions.canChangeName && (
    <Lock className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
  )}
</div>
```

### 2. Priority Selector (Dòng ~730)
```tsx
// TRƯỚC:
<PrioritySelector
  taskId={task.id}
  currentPriority={priority}
  onPriorityChange={handlePriorityChange}
/>

// SAU:
{permissions.canChangePriority ? (
  <PrioritySelector
    taskId={task.id}
    currentPriority={priority}
    onPriorityChange={handlePriorityChange}
  />
) : (
  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg cursor-not-allowed">
    <Lock className="w-3 h-3 text-gray-500" />
    <span className="text-sm text-gray-600">{priority || "MEDIUM"}</span>
  </div>
)}
```

### 3. Due Date Input (Dòng ~740)
```tsx
// TRƯỚC:
<input
  type="date"
  value={dueDate}
  onChange={(e) => setDueDate(e.target.value)}
  className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
/>

// SAU:
<div className="relative">
  <input
    type="date"
    value={dueDate}
    onChange={(e) => {
      if (permissions.canChangeDates) {
        setDueDate(e.target.value);
      } else {
        toast.error("⚠️ Bạn không có quyền sửa ngày tháng");
      }
    }}
    disabled={!permissions.canChangeDates}
    className={`px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
      !permissions.canChangeDates ? "cursor-not-allowed opacity-60 bg-gray-50" : ""
    }`}
  />
  {!permissions.canChangeDates && (
    <Lock className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
  )}
</div>
```

### 4. Start Date Input (Dòng ~755)
```tsx
// TƯƠNG TỰ NHƯ DUE DATE - Apply permissions.canChangeDates
```

### 5. Delete Checklist Button (Dòng ~830)
```tsx
// TRƯỚC:
<button
  type="button"
  onClick={() => handleDeleteChecklist(checklist.checklistId)}
  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded transition-all"
>
  <Trash2 className="w-3.5 h-3.5 text-red-500" />
</button>

// SAU:
{permissions.canDelete && (
  <button
    type="button"
    onClick={() => handleDeleteChecklist(checklist.checklistId)}
    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded transition-all"
  >
    <Trash2 className="w-3.5 h-3.5 text-red-500" />
  </button>
)}
```

### 6. AssigneeSelector (Dòng ~980)
```tsx
// TRƯỚC:
{teamId && (
  <div className="mb-6">
    <AssigneeSelector ... />
  </div>
)}

// SAU:
{teamId && permissions.canAssignTasks && (
  <div className="mb-6">
    <AssigneeSelector ... />
  </div>
)}

// HOẶC hiển thị read-only nếu không có quyền:
{teamId && (
  <div className="mb-6">
    {permissions.canAssignTasks ? (
      <AssigneeSelector ... />
    ) : (
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Lock className="w-4 h-4" />
        <span>Bạn không có quyền assign tasks</span>
      </div>
    )}
  </div>
)}
```

### 7. handlePriorityChange Function (Dòng ~177)
```tsx
// THÊM PERMISSION CHECK:
const handlePriorityChange = async (newPriorityValue: string | null) => {
  // ✅ CHECK PERMISSION
  if (!permissions.canChangePriority) {
    toast.error("⚠️ Bạn không có quyền thay đổi priority");
    return;
  }

  setPriority(newPriorityValue || "Normal");
  await updateTaskAPI(task.id, { priority: newPriorityValue });
};
```

### 8. handleSubmit Function (Dòng ~280)
```tsx
// THÊM PERMISSION CHECKS:
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // ✅ CHECK PERMISSIONS TRƯỚC KHI SUBMIT
  if (!permissions.canEdit && !permissions.canChangeName) {
    toast.error("⚠️ Bạn không có quyền chỉnh sửa task này");
    return;
  }

  setIsSaving(true);
  // ... rest of code
};
```

### 9. Header - Show Permission Badge (Dòng ~670)
```tsx
<div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
  <div className="flex items-center gap-3">
    {/* ... existing code ... */}
  </div>
  
  {/* ✅ THÊM PERMISSION BADGE */}
  <div className="flex items-center gap-2">
    {!isLoadingPermissions && permissions.role === "Member" && (
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 border border-yellow-200 rounded-lg">
        <Shield className="w-4 h-4 text-yellow-600" />
        <span className="text-xs text-yellow-700">View Only Mode</span>
      </div>
    )}
    {permissions.role === "Owner" && (
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
        <Shield className="w-4 h-4 text-blue-600" />
        <span className="text-xs text-blue-700">Full Access</span>
      </div>
    )}
  </div>
</div>
```

## 🎯 SUMMARY CÁC QUYỀN HẠN

### Owner (permissions.role === "Owner")
- ✅ Tất cả quyền (Full Access)

### Member (permissions.role === "Member")
- ✅ `canComment` - Được comment
- ✅ `canUploadFiles` - Được upload file (đã có AttachmentSection)
- ✅ `canDragDrop` - Được kéo thả (xử lý ở TaskView)
- ✅ `canChangeStatus` - Được đổi status (dropdown status)
- ❌ `canChangeName` - KHÔNG được đổi tên
- ❌ `canChangeDates` - KHÔNG được sửa ngày tháng
- ❌ `canChangePriority` - KHÔNG được đổi priority
- ❌ `canDelete` - KHÔNG được xóa
- ❌ `canAssignTasks` - KHÔNG được assign

## 📦 FILES CẦN CẬP NHẬT
1. ✅ `/utils/permissions.ts` - ĐÃ TẠO
2. 🔄 `/components/TaskDetailDrawer.tsx` - CẦN SỬA (follow hướng dẫn trên)
3. 🔄 `/components/AttachmentSection.tsx` - Cần check permissions.canUploadFiles
4. 🔄 `/components/TaskView.tsx` - Cần check permissions.canDragDrop khi drag

## 🚀 TESTING CHECKLIST
- [ ] Member không thể edit task name
- [ ] Member không thể change priority
- [ ] Member không thể change dates
- [ ] Member không thể delete checklist
- [ ] Member không thể assign tasks
- [ ] Member CÓ THỂ comment
- [ ] Member CÓ THỂ upload files
- [ ] Member CÓ THỂ drag drop tasks (change status)
- [ ] Owner có full access tất cả tính năng
