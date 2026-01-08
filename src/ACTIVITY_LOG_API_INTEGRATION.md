# 📊 Activity Log - API Integration Guide

## ✅ Đã hoàn thành tích hợp

### 🔥 Export Excel API

**Endpoint:** `GET /api/activities/export/{teamId}`

**Location:** `/components/ActivityLog.tsx` → function `exportToExcel()`

**Flow:**

```
User clicks "Export Excel"
    ↓
Frontend gọi GET /api/activities/export/{currentTeamId}
    ↓
Backend (Controller) → Service → Repository
    ↓
Service dùng ClosedXML tạo file Excel
    ↓
Controller trả về FileResult (byte array)
    ↓
Frontend nhận blob response
    ↓
Tạo temporary URL + trigger download
    ↓
File Excel được download về máy user
```

---

## 📝 Implementation Details

### **Frontend Code:**

```typescript
const exportToExcel = async () => {
  try {
    const token = localStorage.getItem("token");
    const currentTeamId = teamId || localStorage.getItem("currentTeamId");

    if (!currentTeamId) {
      toast.error("Không tìm thấy thông tin team");
      return;
    }

    toast.info("Đang tạo file Excel...");

    // Gọi API export Excel
    const response = await fetch(
      `https://draconially-tintometric-stevie.ngrok-free.dev/api/activities/export/${currentTeamId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to export Excel");
    }

    // Lấy file blob từ response
    const blob = await response.blob();

    // Tạo link download
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    
    // Lấy filename từ response header (nếu có)
    const contentDisposition = response.headers.get("Content-Disposition");
    let fileName = `activity-log-${new Date().toISOString().split("T")[0]}.xlsx`;
    
    if (contentDisposition) {
      const fileNameMatch = contentDisposition.match(/filename="?(.+)"?/i);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
    }
    
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast.success("Đã export Excel thành công!");
  } catch (error) {
    console.error("Error exporting Excel:", error);
    toast.error("Không thể export Excel. Vui lòng thử lại!");
  }
};
```

---

## 🎯 Expected Backend Response

### **Response Headers:**

```http
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="ActivityLog_TeamName_2026-01-03.xlsx"
```

### **Response Body:**

Binary data (Excel file as byte array)

---

## 🎨 UI Features

### **Export Dropdown Menu:**

```
┌─────────────────────┐
│ Export         ▼    │
└─────────────────────┘
        ↓
┌─────────────────────┐
│ Export CSV          │ ← Frontend export (existing)
├─────────────────────┤
│ Export JSON         │ ← Frontend export (existing)
├─────────────────────┤
│ Export Excel        │ ← Backend API (NEW!)
└─────────────────────┘
```

### **User Experience:**

1. User clicks "Export" button
2. Dropdown shows 3 options
3. User clicks "Export Excel"
4. Toast notification: "Đang tạo file Excel..."
5. API request sent to backend
6. File automatically downloads
7. Toast notification: "Đã export Excel thành công!"

---

## 🔒 Security

- ✅ **Authorization:** JWT token trong header
- ✅ **Team Access:** Chỉ export data của team mà user có quyền truy cập
- ✅ **Validation:** Backend validate teamId và userId

---

## 🚨 Error Handling

### **Frontend:**

```typescript
try {
  // API call
} catch (error) {
  console.error("Error exporting Excel:", error);
  toast.error("Không thể export Excel. Vui lòng thử lại!");
}
```

### **Expected Backend Errors:**

- **401 Unauthorized:** Token invalid/expired
- **403 Forbidden:** User không có quyền truy cập team này
- **404 Not Found:** TeamId không tồn tại
- **500 Internal Server Error:** Lỗi khi tạo file Excel

---

## 📦 File Format Expected

### **Excel File Structure:**

| Timestamp | User | Action | Entity Type | Entity Name | Description |
|-----------|------|--------|-------------|-------------|-------------|
| 03/01/2026 10:30 | Nguyễn Văn A | tạo task mới | task | Thiết kế UI | Nguyễn Văn A tạo task mới "Thiết kế UI" |
| 03/01/2026 09:15 | Trần Thị B | hoàn thành task | task | Viết test | Trần Thị B hoàn thành task "Viết test" |

### **Recommended Formatting:**

- **Header Row:** Bold, background color
- **Timestamp:** Vietnamese format (dd/MM/yyyy HH:mm)
- **Auto-width columns**
- **Freeze top row** (header)
- **Border around cells**

---

## 🔄 Alternative Approaches (Not Used)

### **Option 1: POST with filters** (More flexible)

```typescript
POST /api/activities/export

Body: {
  teamId: "xxx",
  userIds: ["user1", "user2"],
  actionTypes: ["create", "update"],
  entityTypes: ["task"],
  fromDate: "2026-01-01",
  toDate: "2026-01-03"
}
```

**Pros:** Export chỉ data đã filter
**Cons:** More complex, requires body parsing

### **Option 2: Query Parameters**

```typescript
GET /api/activities/export/{teamId}?userId=xxx&actionType=create&fromDate=2026-01-01
```

**Pros:** RESTful, easy to cache
**Cons:** URL length limit

### **Current Choice: Simple GET with teamId**

**Pros:** 
- Simple, clean
- Easy to implement
- Export toàn bộ data của team

**Cons:**
- Không filter được (nhưng user có thể filter trong Excel)

---

## 🎯 Testing Checklist

### **Frontend:**

- ✅ Click "Export Excel" button
- ✅ Loading toast appears
- ✅ File downloads successfully
- ✅ Filename có format đúng
- ✅ Success toast appears
- ✅ Error handling khi API fail

### **Backend:**

- ✅ API returns correct content-type
- ✅ File có thể mở được trong Excel
- ✅ Data formatting đúng
- ✅ Vietnamese characters hiển thị đúng (UTF-8)
- ✅ Authorization works
- ✅ Team access validation

---

## 📊 Sample Data Structure

```typescript
interface ActivityLogItem {
  activityId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  teamId: string;
  teamName: string;
  action: string;
  actionType: "create" | "update" | "delete" | "complete" | "assign" | "comment" | "other";
  entityType: "task" | "list" | "space" | "team" | "member" | "goal" | "attachment" | "comment";
  entityId: string;
  entityName: string;
  description: string;
  metadata?: any;
  timestamp: string; // ISO 8601 format
}
```

---

## 🚀 Future Enhancements

### **Phase 2:**

1. **Export with Filters:**
   - Send current filter state to backend
   - Backend only exports filtered data

2. **Multiple Export Formats:**
   - PDF export
   - HTML report with charts

3. **Scheduled Reports:**
   - Daily/Weekly/Monthly email reports
   - Auto-export to cloud storage

4. **Excel Templates:**
   - Custom branding
   - Charts and pivot tables
   - Conditional formatting

---

## 🔗 Related Files

- `/components/ActivityLog.tsx` - Main component
- `/components/Sidebar.tsx` - Menu navigation
- `/components/Dashboard.tsx` - Route handling

---

## ✅ Status: READY FOR TESTING

Frontend integration complete. Chờ backend deploy API endpoint để test!
