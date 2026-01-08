# Auto-Refresh Data Flow - Chatbot Integration

## 🎯 Mục tiêu
Tự động refresh danh sách tasks khi AI Chatbot tạo task thành công, giúp người dùng nhìn thấy task mới ngay lập tức mà không cần reload trang.

## 🔄 Flow hoạt động

### 1. Chatbot Component (AIChatBot.tsx / ChatbotView.tsx)
- **Detect Success Message**: Khi nhận được response từ server, kiểm tra nội dung có chứa:
  - `"✅ Đã tạo task thành công"`
  - `"✅"` hoặc
  - Cả `"task"` và `"thành công"` trong cùng một message

```typescript
// 🔥 DETECT MESSAGE TẠO TASK THÀNH CÔNG VÀ TRIGGER REFRESH
if (aiMsg.content.includes("✅ Đã tạo task thành công") || 
    aiMsg.content.includes("✅") || 
    (aiMsg.content.toLowerCase().includes("task") && aiMsg.content.toLowerCase().includes("thành công"))) {
  console.log("🔄 [AI POPUP] Task created successfully, triggering refresh...");
  setTimeout(() => {
    onRefreshData?.();
    toast.success("Dữ liệu đã được cập nhật!");
  }, 500);
}
```

### 2. Dashboard Component (Dashboard.tsx)
- **Handler Function**: Tạo `handleRefreshFromChatbot()` để xử lý refresh request
- **State Management**: Sử dụng `refreshTrigger` state để trigger re-render

```typescript
// 🔥 HANDLER ĐỂ REFRESH DATA TỪ CHATBOT
const handleRefreshFromChatbot = () => {
  console.log("🔄 [DASHBOARD] Refresh data requested from chatbot");
  setRefreshTrigger(prev => prev + 1); // Trigger re-render
};
```

- **Pass Props**: Truyền callback xuống các component con
  - `AIChatBot`: onRefreshData={handleRefreshFromChatbot}
  - `ChatbotView`: onRefresh={handleRefreshFromChatbot}
  - `TaskView`: onRefreshRequest={refreshTrigger}

### 3. TaskView Component (TaskView.tsx)
- **Listen for Refresh**: useEffect lắng nghe `onRefreshRequest` prop
- **Execute Refresh**: Gọi lại `fetchTasks()` để load dữ liệu mới

```typescript
// 🔥 EFFECT ĐỂ REFRESH TASKS KHI CHATBOT TẠO TASK THÀNH CÔNG
useEffect(() => {
  if (onRefreshRequest) {
    console.log("🔄 [TASKVIEW] Received refresh request from chatbot");
    // Refresh tasks nếu đang trong list view
    if (selectedView.startsWith("list-")) {
      const listId = selectedView.replace("list-", "");
      fetchTasks(listId);
    }
  }
}, [onRefreshRequest]);
```

## 📊 Sequence Diagram

```
User → ChatBot: "Tạo task mới..."
ChatBot → Server: POST /api/Chat/send
Server → ChatBot: "✅ Đã tạo task thành công"
ChatBot: Detect success message
ChatBot → Dashboard: onRefreshData()
Dashboard: setRefreshTrigger(prev => prev + 1)
Dashboard → TaskView: onRefreshRequest={refreshTrigger}
TaskView: useEffect detected change
TaskView → API: fetchTasks()
API → TaskView: Updated task list
TaskView: Re-render with new data
User: Sees new task immediately! 🎉
```

## ✨ Tính năng bổ sung

### Click Task Link để Refresh
Khi user click vào task link trong chatbot response (format: `task://taskId`), hệ thống cũng sẽ trigger refresh:

```typescript
onClick={() => {
  console.log("🎯 [AI POPUP] Opening task:", taskId);
  onOpenTaskDetail?.(taskId);
  setIsOpen(false);
  onRefreshData?.(); // 🔥 Refresh data
}}
```

## 🎨 User Experience

1. **No Manual Refresh**: User không cần refresh trang hoặc chuyển view
2. **Instant Feedback**: Toast notification "Dữ liệu đã được cập nhật!"
3. **Smooth Animation**: Task mới xuất hiện với animation từ Motion/React
4. **Auto Close**: Chatbot popup có thể đóng sau khi tạo task

## 🔧 Lưu ý kỹ thuật

- **Delay 500ms**: Cho server thời gian xử lý và lưu database
- **Conditional Refresh**: Chỉ refresh khi đang ở list view
- **Type Safety**: Sử dụng optional chaining (`?.()`) để tránh lỗi
- **Multiple Triggers**: Hỗ trợ cả AIChatBot (popup) và ChatbotView (full page)

## 🚀 Mở rộng trong tương lai

- [ ] Refresh cho PersonalWorkspace
- [ ] Refresh cho ListView (danh sách Lists)
- [ ] WebSocket real-time updates
- [ ] Optimistic UI updates
- [ ] Undo/Redo functionality
