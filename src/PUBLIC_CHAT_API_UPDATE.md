# Public Chat API Update - Documentation

## Tổng quan
Cập nhật PublicChatBot component để tích hợp với API mới `/api/public-chat/send` với hỗ trợ sessionId để theo dõi cuộc hội thoại của từng khách hàng.

## 🔄 Thay đổi chính

### API Endpoint Cũ
```
POST /api/Chat/send
Body: { "message": "string" }
```

### API Endpoint Mới
```
POST /api/public-chat/send
Body: {
  "message": "string",
  "sessionId": "string"
}
```

## 📡 API Integration

### POST /api/public-chat/send

**Request:**
```typescript
POST /api/public-chat/send
Headers:
  Content-Type: application/json
  ngrok-skip-browser-warning: true
  
Body: {
  message: string;    // Required - Tin nhắn từ người dùng
  sessionId: string;  // Required - Session ID để track cuộc hội thoại
}
```

**Response:**
```typescript
200 OK
{
  reply?: string;      // Hoặc
  response?: string;   // Hoặc
  message?: string;    // Câu trả lời từ AI
}
```

## 🔑 Session Management

### SessionId Generation
Component tự động tạo và quản lý sessionId cho mỗi người dùng:

```typescript
const getSessionId = () => {
  let sessionId = sessionStorage.getItem("publicChatSessionId");
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem("publicChatSessionId", sessionId);
  }
  return sessionId;
};
```

### SessionId Format
```
session_{timestamp}_{random_string}
Ví dụ: session_1704211200000_a7f9k2x
```

### SessionId Lifecycle
- **Tạo mới**: Khi người dùng lần đầu mở chatbot
- **Lưu trữ**: Trong sessionStorage (tồn tại trong tab hiện tại)
- **Tái sử dụng**: Giữ nguyên sessionId trong suốt session
- **Xóa**: Khi đóng tab/browser

## 💾 Data Persistence

### Messages Storage
- **Location**: sessionStorage
- **Key**: `publicChatMessages`
- **Scope**: Tab hiện tại (không share giữa các tab)
- **Format**: JSON array of Message objects

### SessionId Storage
- **Location**: sessionStorage
- **Key**: `publicChatSessionId`
- **Scope**: Tab hiện tại
- **Format**: String

## 🎯 Benefits của SessionId

1. **Conversation Tracking**: Backend có thể theo dõi lịch sử hội thoại của từng session
2. **Context Awareness**: AI có thể hiểu ngữ cảnh từ các tin nhắn trước
3. **Analytics**: Track user engagement và conversation metrics
4. **Debugging**: Dễ dàng debug issues với specific session

## 🔧 Implementation Details

### Component State
```typescript
const [isOpen, setIsOpen] = useState(false);
const [messages, setMessages] = useState<Message[]>([]);
const [inputValue, setInputValue] = useState("");
const [isLoading, setIsLoading] = useState(false);
```

### Message Flow
1. User nhập tin nhắn
2. Component thêm user message vào state
3. Generate/retrieve sessionId
4. Gửi API request với message + sessionId
5. Nhận response từ backend
6. Thêm AI response vào state
7. Lưu messages vào sessionStorage

### Error Handling
- Network errors → "Không thể kết nối. Vui lòng kiểm tra kết nối mạng."
- API errors → "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau."
- Empty response → "Xin lỗi, tôi không có câu trả lời."

## 📱 Features

✅ Auto-generate unique sessionId  
✅ Persist sessionId across component re-renders  
✅ Send sessionId with every message  
✅ Support multiple response field names (reply/response/message)  
✅ Session-scoped message history  
✅ Error handling with user-friendly messages  
✅ Loading states và animations  

## 🚀 Testing

### Manual Testing
1. Mở chatbot lần đầu → Check console log cho sessionId mới
2. Gửi vài tin nhắn → Verify sessionId giữ nguyên
3. Refresh page → SessionId và messages vẫn còn
4. Đóng tab và mở lại → SessionId và messages mới

### SessionStorage Inspection
```javascript
// Trong browser console:
sessionStorage.getItem('publicChatSessionId')
sessionStorage.getItem('publicChatMessages')
```

## 🔐 Security & Privacy

- **No Authentication**: Public chatbot, không cần đăng nhập
- **Session-only Storage**: Data xóa khi đóng tab
- **No PII Collection**: Chỉ lưu sessionId tạm thời
- **CORS Friendly**: No authentication headers

## 🐛 Known Limitations

- SessionId tự tạo ở frontend (không validate từ backend)
- Không có mechanism để "kết thúc" session
- Mỗi tab mới = session mới (không sync giữa tabs)
- Không có retry logic cho failed requests

## 💡 Future Enhancements

- [ ] Backend-generated sessionId
- [ ] Session expiration handling
- [ ] Retry mechanism cho failed requests
- [ ] Cross-tab session sync
- [ ] Session analytics dashboard
- [ ] Rate limiting per session

---

**Version:** 2.0.0  
**Last Updated:** January 2, 2026  
**Changed From:** /api/Chat/send  
**Changed To:** /api/public-chat/send
