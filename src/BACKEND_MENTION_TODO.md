# Mention System - Backend Requirements

## ⚠️ BACKEND TODO

The Mention (@Tag) system is implemented on the frontend but requires backend support.

### Required API Endpoint

**GET /api/mention/search?query={keyword}**

**Description:** Search for users and tasks that can be mentioned in comments.

**Query Parameters:**
- `query` (string, required): Search keyword to filter users/tasks

**Response Format (200 OK):**
```json
[
  {
    "id": "guid-user-1",
    "displayText": "Nguyễn Văn A",
    "type": "User",
    "avatar": "https://example.com/avatar.jpg" // Can be null
  },
  {
    "id": "guid-task-2",
    "displayText": "Fix Login Bug",
    "type": "Task",
    "avatar": null
  }
]
```

**Response Format (Empty):**
```json
[]
```

### Backend Logic

1. **User Search:**
   - Search in `fullName`, `username`, or `email`
   - Return only users in the same team as the current user
   - Include avatar URL if available

2. **Task Search:**
   - Search in task `name` or `description`
   - Return only tasks visible to the current user (based on team/space permissions)
   - Avatar can be null for tasks

3. **Ordering:**
   - Prioritize exact matches
   - Order by relevance (e.g., starts with query → contains query)
   - Limit to 10-20 results for performance

### Current Status

❌ **Backend endpoint not implemented** (Returns 400)
✅ Frontend is ready and will work immediately when backend is available
✅ Frontend handles 400/404 errors gracefully (no UI disruption)

### Testing Frontend

To test the frontend before backend is ready, uncomment the mock data in:
`/components/MentionInput.tsx` line 82-85

```typescript
setSuggestions([
  { id: "mock-1", displayText: "John Doe", type: "User", avatar: null },
  { id: "mock-2", displayText: "Test Task", type: "Task", avatar: null },
]);
```

### Comment Format

When comments are submitted, mentions are formatted as:
```
@[Display Name](Type:ID)
```

Example:
```
Nhờ @[Nguyễn Văn A](User:guid-123) check task @[Fix Bug](Task:guid-456)
```

Backend should:
1. ✅ Store this formatted string in database
2. ✅ Return the same formatted string when fetching comments
3. ✅ (Optional) Parse mentions for notifications

### Frontend Components

- `/components/MentionInput.tsx` - Input with @ mention detection
- `/components/CommentText.tsx` - Renders parsed mentions as clickable badges
- `/utils/mentions.ts` - Parsing and formatting utilities
- `/components/TaskDetailDrawer.tsx` - Integrated mention system

---

**Once backend implements the API, the mention system will work seamlessly!** 🚀
