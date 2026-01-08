# 🔔 Backend Integration Guide - Notification System

## 📌 Overview
Guide này hướng dẫn Backend Developer (.NET) cách tự động trigger notifications cho các events quan trọng trong hệ thống Task Management.

---

## 🎯 Key Events Cần Trigger Notifications

### 1️⃣ **TASK ASSIGNMENT**
**Trigger**: Khi task được assign cho user
**Recipient**: Assignee (người được giao)
**Type**: INFO

```csharp
// API: POST /api/TaskAssignees
[HttpPost]
public async Task<IActionResult> AssignTaskToUser(AssignTaskDto dto)
{
    // ... assign task logic ...
    
    var task = await _context.Tasks.FindAsync(dto.TaskId);
    var assignee = await _context.Users.FindAsync(dto.UserId);
    
    // Tạo notification
    await CreateNotificationAsync(new NotificationDto
    {
        UserId = dto.UserId,
        Title = "📋 Task mới được giao",
        Message = $"Bạn được giao task: '{task.Name}'",
        Type = "INFO",
        RelatedEntityId = task.Id,
        RelatedEntityType = "Task"
    });
    
    return Ok();
}
```

---

### 2️⃣ **TASK COMPLETION**
**Trigger**: Khi task status chuyển sang COMPLETE
**Recipient**: Task creator + Team members
**Type**: SUCCESS

```csharp
// API: PATCH /api/Tasks/{id}/status
[HttpPatch("{id}/status")]
public async Task<IActionResult> UpdateTaskStatus(string id, UpdateStatusDto dto)
{
    var task = await _context.Tasks.FindAsync(id);
    
    if (dto.Status == "COMPLETE" && task.Status != "COMPLETE")
    {
        task.Status = "COMPLETE";
        task.DateClosed = DateTime.UtcNow;
        
        // Notify task creator
        await CreateNotificationAsync(new NotificationDto
        {
            UserId = task.CreatorId,
            Title = "✅ Task đã hoàn thành",
            Message = $"Task '{task.Name}' đã được đánh dấu hoàn thành",
            Type = "SUCCESS",
            RelatedEntityId = task.Id,
            RelatedEntityType = "Task"
        });
    }
    
    await _context.SaveChangesAsync();
    return Ok();
}
```

---

### 3️⃣ **DEADLINE WARNINGS**
**Trigger**: Background job check tasks có deadline trong 24h/1h
**Recipient**: Assignees + Creator
**Type**: WARNING (24h), ERROR (1h)

```csharp
// Background Service hoặc Hangfire Job
public class DeadlineNotificationService : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            await CheckDeadlines();
            await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
        }
    }
    
    private async Task CheckDeadlines()
    {
        var now = DateTime.UtcNow;
        var tasks = await _context.Tasks
            .Where(t => t.Status != "COMPLETE" 
                     && t.DueDate != null 
                     && !t.IsArchived)
            .Include(t => t.Assignees)
            .ToListAsync();
        
        foreach (var task in tasks)
        {
            var timeUntilDue = task.DueDate.Value - now;
            
            // Cảnh báo 24 giờ
            if (timeUntilDue.TotalHours <= 24 && timeUntilDue.TotalHours > 1)
            {
                foreach (var assignee in task.Assignees)
                {
                    await CreateNotificationAsync(new NotificationDto
                    {
                        UserId = assignee.UserId,
                        Title = "⚠️ Task sắp hết hạn",
                        Message = $"Task '{task.Name}' sẽ hết hạn trong {Math.Round(timeUntilDue.TotalHours)}h",
                        Type = "WARNING",
                        RelatedEntityId = task.Id,
                        RelatedEntityType = "Task"
                    });
                }
            }
            
            // Cảnh báo 1 giờ (URGENT)
            if (timeUntilDue.TotalHours <= 1 && timeUntilDue.TotalHours > 0)
            {
                foreach (var assignee in task.Assignees)
                {
                    await CreateNotificationAsync(new NotificationDto
                    {
                        UserId = assignee.UserId,
                        Title = "🚨 Task GẤP sắp hết hạn!",
                        Message = $"Task '{task.Name}' sẽ hết hạn trong {Math.Round(timeUntilDue.TotalMinutes)} phút!",
                        Type = "ERROR",
                        RelatedEntityId = task.Id,
                        RelatedEntityType = "Task"
                    });
                }
            }
        }
    }
}
```

---

### 4️⃣ **TASK OVERDUE**
**Trigger**: Task quá hạn (DueDate < now)
**Recipient**: Assignees + Creator
**Type**: ERROR

```csharp
private async Task CheckOverdueTasks()
{
    var now = DateTime.UtcNow;
    var overdueTasks = await _context.Tasks
        .Where(t => t.Status != "COMPLETE" 
                 && t.DueDate < now 
                 && !t.IsArchived)
        .Include(t => t.Assignees)
        .ToListAsync();
    
    foreach (var task in overdueTasks)
    {
        var daysOverdue = (now - task.DueDate.Value).Days;
        
        foreach (var assignee in task.Assignees)
        {
            await CreateNotificationAsync(new NotificationDto
            {
                UserId = assignee.UserId,
                Title = "❌ Task đã quá hạn",
                Message = $"Task '{task.Name}' đã quá hạn {daysOverdue} ngày",
                Type = "ERROR",
                RelatedEntityId = task.Id,
                RelatedEntityType = "Task"
            });
        }
    }
}
```

---

### 5️⃣ **COMMENT/MENTION**
**Trigger**: Khi có comment mới trên task
**Recipient**: Task creator + Assignees (trừ người comment)
**Type**: INFO

```csharp
// API: POST /api/Comments
[HttpPost]
public async Task<IActionResult> CreateComment(CreateCommentDto dto)
{
    var comment = new Comment
    {
        TaskId = dto.TaskId,
        UserId = dto.UserId,
        CommentText = dto.CommentText,
        DateCreated = DateTime.UtcNow
    };
    
    _context.Comments.Add(comment);
    await _context.SaveChangesAsync();
    
    // Notify task creator and assignees
    var task = await _context.Tasks
        .Include(t => t.Assignees)
        .FirstOrDefaultAsync(t => t.Id == dto.TaskId);
    
    var commenter = await _context.Users.FindAsync(dto.UserId);
    var recipientIds = new HashSet<string> { task.CreatorId };
    
    foreach (var assignee in task.Assignees)
    {
        if (assignee.UserId != dto.UserId)
            recipientIds.Add(assignee.UserId);
    }
    
    foreach (var recipientId in recipientIds)
    {
        await CreateNotificationAsync(new NotificationDto
        {
            UserId = recipientId,
            Title = "💬 Comment mới",
            Message = $"{commenter.FullName} đã comment: \"{dto.CommentText.Substring(0, Math.Min(50, dto.CommentText.Length))}...\"",
            Type = "INFO",
            RelatedEntityId = task.Id,
            RelatedEntityType = "Task"
        });
    }
    
    return Ok(comment);
}
```

---

### 6️⃣ **TEAM INVITATION**
**Trigger**: Khi user được mời vào team
**Recipient**: Invited user
**Type**: INFO

```csharp
// API: POST /api/TeamMembers
[HttpPost]
public async Task<IActionResult> InviteToTeam(InviteTeamMemberDto dto)
{
    // ... invite logic ...
    
    var team = await _context.Teams.FindAsync(dto.TeamId);
    var inviter = await _context.Users.FindAsync(dto.InviterId);
    
    await CreateNotificationAsync(new NotificationDto
    {
        UserId = dto.UserId,
        Title = "🎉 Lời mời tham gia Team",
        Message = $"{inviter.FullName} đã mời bạn tham gia team '{team.Name}'",
        Type = "INFO",
        RelatedEntityId = team.TeamId,
        RelatedEntityType = "Team"
    });
    
    return Ok();
}
```

---

## 🛠️ Notification Service Helper

### **INotificationService Interface**

```csharp
public interface INotificationService
{
    Task<Notification> CreateNotificationAsync(NotificationDto dto);
    Task<List<Notification>> GetUserNotificationsAsync(string userId);
    Task<bool> MarkAsReadAsync(string notificationId);
    Task<int> GetUnreadCountAsync(string userId);
}
```

### **NotificationService Implementation**

```csharp
public class NotificationService : INotificationService
{
    private readonly ApplicationDbContext _context;
    
    public NotificationService(ApplicationDbContext context)
    {
        _context = context;
    }
    
    public async Task<Notification> CreateNotificationAsync(NotificationDto dto)
    {
        var notification = new Notification
        {
            Id = Guid.NewGuid().ToString(),
            UserId = dto.UserId,
            Title = dto.Title,
            Message = dto.Message,
            Type = dto.Type,
            IsRead = false,
            DateCreated = DateTime.UtcNow,
            RelatedEntityId = dto.RelatedEntityId,
            RelatedEntityType = dto.RelatedEntityType
        };
        
        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
        
        return notification;
    }
    
    public async Task<List<Notification>> GetUserNotificationsAsync(string userId)
    {
        return await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.DateCreated)
            .Take(50) // Limit to 50 recent notifications
            .ToListAsync();
    }
    
    public async Task<bool> MarkAsReadAsync(string notificationId)
    {
        var notification = await _context.Notifications.FindAsync(notificationId);
        if (notification == null) return false;
        
        notification.IsRead = true;
        await _context.SaveChangesAsync();
        
        return true;
    }
    
    public async Task<int> GetUnreadCountAsync(string userId)
    {
        return await _context.Notifications
            .CountAsync(n => n.UserId == userId && !n.IsRead);
    }
}
```

---

## 📝 DTO Classes

```csharp
public class NotificationDto
{
    public string UserId { get; set; }
    public string Title { get; set; }
    public string Message { get; set; }
    public string Type { get; set; } // INFO, SUCCESS, WARNING, ERROR
    public string? RelatedEntityId { get; set; }
    public string? RelatedEntityType { get; set; } // Task, Team, Space, etc.
}
```

---

## ⚙️ Startup Configuration

```csharp
// Program.cs hoặc Startup.cs
public void ConfigureServices(IServiceCollection services)
{
    // ... other services ...
    
    services.AddScoped<INotificationService, NotificationService>();
    services.AddHostedService<DeadlineNotificationService>();
    
    // Nếu dùng Hangfire
    services.AddHangfire(config => 
        config.UseSqlServerStorage(Configuration.GetConnectionString("DefaultConnection")));
    services.AddHangfireServer();
}

public void Configure(IApplicationBuilder app)
{
    // ... other middleware ...
    
    // Setup recurring jobs
    RecurringJob.AddOrUpdate<DeadlineNotificationService>(
        "check-deadlines",
        service => service.CheckDeadlines(),
        Cron.Hourly);
}
```

---

## 🧪 Testing

### **Manual Test API**
```bash
curl -X POST "https://your-api.com/api/Notification" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "title": "Test Notification",
    "message": "This is a test message",
    "type": "INFO",
    "isRead": false
  }'
```

---

## 🎯 Best Practices

1. **Avoid Spam**: Không gửi quá nhiều notifications cho cùng 1 event
2. **Batch Notifications**: Group similar notifications (ví dụ: "3 tasks mới" thay vì 3 notifications riêng)
3. **User Preferences**: Trong tương lai, cho phép user tắt/bật từng loại notification
4. **Cleanup Old Notifications**: Xóa notifications cũ hơn 30 ngày để giảm DB load
5. **Rate Limiting**: Giới hạn số notifications mỗi user có thể nhận trong 1 giờ

---

## 🚀 Deployment Checklist

- [ ] NotificationService registered in DI
- [ ] Background service enabled
- [ ] Database migration cho Notification table
- [ ] API endpoints tested
- [ ] CORS configured properly
- [ ] Authentication/Authorization checked
- [ ] Logging configured
- [ ] Error handling implemented

---

✅ **Backend integration hoàn tất! Frontend đã sẵn sàng nhận notifications.**
