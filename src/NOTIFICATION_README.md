# 🔔 Hệ Thống Notification

## 📋 Tổng Quan

Hệ thống thông báo đã được tích hợp với 3 API endpoints:

1. **GET** `/api/Notification/user/{userId}` - Lấy danh sách thông báo
2. **PUT** `/api/Notification/read/{id}` - Đánh dấu đã đọc
3. **POST** `/api/Notification` - Tạo thông báo mới

---

## 🎨 Tính Năng

### ✅ **NotificationPanel Component**
- **Vị trí**: Header của TaskView (bên cạnh Settings, Help icons)
- **Hiển thị**: 
  - Bell icon với badge số lượng thông báo chưa đọc
  - Dropdown panel với danh sách thông báo
  - Visual indicators theo loại (Success, Warning, Error, Info)
- **Tương tác**:
  - Click bell icon để mở/đóng panel
  - Click notification để đánh dấu đã đọc
  - Hover để hiện nút delete
  - Click "Đánh dấu tất cả đã đọc" để mark all

### 🔄 **Auto-Refresh**
- Poll notifications mỗi **30 giây**
- Tự động cập nhật badge count
- Real-time UI updates khi đánh dấu đã đọc

### 🧪 **NotificationTester** (Development Tool)
- **Vị trí**: Floating button góc dưới bên phải
- **Mục đích**: Test tạo notification
- **Sử dụng**:
  1. Click nút "+" màu gradient
  2. Nhập Title, Message, Type
  3. Click "Tạo thông báo"
  4. Notification sẽ xuất hiện trong NotificationPanel

---

## 📊 Notification Types & Colors

| Type | Color | Use Case |
|------|-------|----------|
| **INFO** | 🔵 Blue | Thông tin chung, cập nhật hệ thống |
| **SUCCESS** | 🟢 Green | Task hoàn thành, action thành công |
| **WARNING** | 🟡 Yellow | Cảnh báo, deadline sắp tới |
| **ERROR** | 🔴 Red | Lỗi, task overdue, action failed |

---

## 🔧 API Request/Response

### **GET Notifications**
```typescript
GET /api/Notification/user/{userId}
Headers: Authorization: Bearer {token}

Response: Notification[]
{
  id: string
  userId: string
  title: string
  message: string
  type: string
  isRead: boolean
  dateCreated: string
  relatedEntityId?: string
  relatedEntityType?: string
}
```

### **Mark as Read**
```typescript
PUT /api/Notification/read/{id}
Headers: Authorization: Bearer {token}

Response: 200 OK
```

### **Create Notification**
```typescript
POST /api/Notification
Headers: Authorization: Bearer {token}
Content-Type: application/json

Body: {
  userId: string
  title: string
  message: string
  type: string
  isRead: boolean
}

Response: 201 Created
```

---

## 🎯 Use Cases

### 1️⃣ **Task Assignment**
```typescript
POST /api/Notification
{
  userId: "{assigneeId}",
  title: "Task mới được giao",
  message: "Bạn được giao task: 'Hoàn thành báo cáo Q4'",
  type: "INFO",
  isRead: false
}
```

### 2️⃣ **Task Deadline Warning**
```typescript
POST /api/Notification
{
  userId: "{userId}",
  title: "⚠️ Task sắp hết hạn",
  message: "Task 'Báo cáo Q4' sẽ hết hạn trong 2 giờ nữa",
  type: "WARNING",
  isRead: false
}
```

### 3️⃣ **Task Completion**
```typescript
POST /api/Notification
{
  userId: "{creatorId}",
  title: "✅ Task đã hoàn thành",
  message: "{assigneeName} đã hoàn thành task 'Báo cáo Q4'",
  type: "SUCCESS",
  isRead: false
}
```

---

## 🚀 Triển Khai Tự Động

### **Backend Event Triggers**

Backend nên tự động tạo notifications khi:

1. **Task được assign** → Gửi INFO notification cho assignee
2. **Task deadline < 1 giờ** → Gửi WARNING notification
3. **Task overdue** → Gửi ERROR notification
4. **Comment mới** → Gửi INFO notification cho task creator
5. **Status changed** → Gửi SUCCESS notification cho liên quan

### **Ví dụ Backend Logic** (C# .NET)
```csharp
// TaskAssignees Controller - Khi assign task
[HttpPost]
public async Task<IActionResult> AssignTask(AssignTaskDto dto)
{
    // Assign task logic...
    
    // Tạo notification
    await _notificationService.CreateNotification(new Notification
    {
        UserId = dto.AssigneeId,
        Title = "Task mới được giao",
        Message = $"Bạn được giao task: '{task.Name}'",
        Type = "INFO",
        IsRead = false
    });
    
    return Ok();
}
```

---

## 📱 Future Enhancements

### 🔮 **Planned Features**
- [ ] Push notifications (Web Push API)
- [ ] Email notifications
- [ ] Notification preferences/settings
- [ ] Group notifications by type
- [ ] Search/filter notifications
- [ ] Notification history archive
- [ ] Mark as unread functionality
- [ ] Notification sound/vibration

### 🎨 **UI Improvements**
- [ ] Different icons per notification type
- [ ] Animation khi có notification mới
- [ ] Toast notifications cho urgent alerts
- [ ] Notification categories/tabs

---

## 🐛 Troubleshooting

### **Notification không hiển thị?**
1. Kiểm tra userId có đúng không
2. Check console logs cho API errors
3. Verify token còn valid
4. Kiểm tra CORS và ngrok-skip-browser-warning header

### **Badge count không đúng?**
1. Refresh lại page
2. Check API response có đúng isRead status
3. Verify polling interval (30s)

---

## 👨‍💻 Developer Notes

- **Component**: `/components/NotificationPanel.tsx`
- **Tester**: `/components/NotificationTester.tsx`
- **Usage**: Import vào TaskView header
- **Poll Interval**: 30 seconds (configurable)
- **Max Height**: 500px with scroll

---

🎉 **Hệ thống notification đã sẵn sàng sử dụng!**
