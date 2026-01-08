import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Bot, User, Trash2, Plus, MessageSquare, Sparkles, Loader2, Menu, X, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner@2.0.3";

const API_BASE_URL = "https://draconially-tintometric-stevie.ngrok-free.dev/api/Chat";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

interface ChatbotViewProps {
  currentTeamId?: string;
  currentSpaceId?: string;
  currentListId?: string;
  onOpenTaskDetail?: (taskId: string) => void;  // 🔥 THÊM PROP NÀY
  onRefresh?: () => void;  // 🔥 THÊM PROP ĐỂ REFRESH DATA
}

export function ChatbotView({ currentTeamId, currentSpaceId, currentListId, onOpenTaskDetail, onRefresh }: ChatbotViewProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Lấy hội thoại hiện tại
  const currentConversation = conversations.find((c) => c.id === currentConversationId);

  // 🔥 CUSTOM MARKDOWN COMPONENTS - Bắt link task://
  const MarkdownComponents: any = {
    a: ({ href, children }: any) => {
      // Kiểm tra nếu link bắt đầu bằng "task://"
      if (href && href.startsWith("task://")) {
        const taskId = href.replace("task://", "");
        return (
          <button 
            onClick={() => {
              console.log("🎯 [CHATBOT] Opening task:", taskId);
              onOpenTaskDetail?.(taskId);
              onRefresh?.(); // 🔥 TRIGGER REFRESH KHI MỞ TASK
            }}
            className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1 hover:bg-blue-50 px-1 rounded transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            {children}
          </button>
        );
      }
      // Link thường thì hiển thị bình thường
      return (
        <a 
          href={href} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-blue-500 underline hover:text-blue-700"
        >
          {children}
        </a>
      );
    }
  };

  // FETCH CONVERSATION HISTORY KHI MOUNT
  useEffect(() => {
    fetchConversationHistory();
  }, []);

  // Auto scroll khi có message mới
  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversationHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/history`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (res.ok) {
        const data = await res.json();
        console.log("📥 [CHATBOT FULL] Loaded history:", data);

        if (data && data.length > 0) {
          const transformedConvs: Conversation[] = data.map((conv: any) => ({
            id: conv.conversationId || conv.id,
            title: conv.title || "Untitled Conversation",
            messages: [],
            createdAt: new Date(conv.createdAt),
          }));

          setConversations(transformedConvs);
          // Auto chọn conversation đầu tiên
          if (transformedConvs.length > 0) {
            await loadConversation(transformedConvs[0].id);
          }
        }
      }
    } catch (error) {
      console.error("❌ Error loading history:", error);
      toast.error("Không thể tải lịch sử chat");
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const loadConversation = async (conversationId: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/conversation/${conversationId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (res.ok) {
        const data = await res.json();
        console.log("📥 [CHATBOT] Loaded conversation:", data);

        const transformedMessages: Message[] = (data.messages || []).map((msg: any) => ({
          id: msg.messageId || msg.id,
          role: msg.role === "User" || msg.role === "user" ? "user" : "assistant",
          content: msg.content,
          timestamp: new Date(msg.timestamp),
        }));

        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === conversationId
              ? { ...conv, messages: transformedMessages }
              : conv
          )
        );

        setCurrentConversationId(conversationId);
      }
    } catch (error) {
      console.error("❌ Error loading conversation:", error);
      toast.error("Không thể tải conversation");
    }
  };

  const deleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm("Bạn có chắc muốn xóa đoạn chat này?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/conversation/${conversationId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (res.ok) {
        setConversations((prev) => prev.filter((c) => c.id !== conversationId));
        
        if (currentConversationId === conversationId) {
          setCurrentConversationId(null);
        }
        
        toast.success("Đã xóa đoạn chat");
      }
    } catch (error) {
      console.error("❌ Error deleting conversation:", error);
      toast.error("Không thể xóa conversation");
    }
  };

  const startNewConversation = () => {
    setCurrentConversationId(null);
    inputRef.current?.focus();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userText = inputMessage.trim();
    setInputMessage("");

    // Nếu là conversation mới, tạo optimistic update
    const tempConvId = currentConversationId || "temp-" + Date.now();
    const isNewConversation = !currentConversationId;

    const userMsg: Message = {
      id: "temp-" + Date.now(),
      role: "user",
      content: userText,
      timestamp: new Date(),
    };

    if (isNewConversation) {
      const newConv: Conversation = {
        id: tempConvId,
        title: userText.substring(0, 50) + (userText.length > 50 ? "..." : ""),
        messages: [userMsg],
        createdAt: new Date(),
      };
      setConversations((prev) => [newConv, ...prev]);
      setCurrentConversationId(tempConvId);
    } else {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === currentConversationId
            ? { ...conv, messages: [...conv.messages, userMsg] }
            : conv
        )
      );
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const teamId = currentTeamId || localStorage.getItem("currentTeamId") || undefined;
      const spaceId = currentSpaceId || localStorage.getItem("currentSpaceId") || undefined;
      const listId = currentListId || localStorage.getItem("currentListId") || undefined;

      console.log("🔍 [CHATBOT FULL] Context being sent:", {
        currentTeamId: teamId,
        currentSpaceId: spaceId,
        currentListId: listId,
        message: userText,
      });

      const res = await fetch(`${API_BASE_URL}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          conversationId: isNewConversation ? null : currentConversationId,
          message: userText,
          currentTeamId: teamId,
          currentSpaceId: spaceId,
          currentListId: listId,
        }),
      });

      if (!res.ok) throw new Error("Lỗi kết nối Server");

      const data = await res.json();

      const aiMsg: Message = {
        id: "ai-" + Date.now(),
        role: "assistant",
        content: data.reply || "Xin lỗi, tôi không thể trả lời lúc này.",
        timestamp: new Date(),
      };

      // 🔥 DETECT MESSAGE TẠO TASK THÀNH CÔNG VÀ TRIGGER REFRESH
      if (aiMsg.content.includes("✅ Đã tạo task thành công") || 
          aiMsg.content.includes("✅") || 
          (aiMsg.content.toLowerCase().includes("task") && aiMsg.content.toLowerCase().includes("thành công"))) {
        console.log("🔄 [CHATBOT VIEW] Task created successfully, triggering refresh...");
        // Delay một chút để server xử lý xong
        setTimeout(() => {
          onRefresh?.();
          toast.success("Dữ liệu đã được cập nhật!");
        }, 500);
      }

      // Update conversation với conversationId từ backend
      if (data.conversationId) {
        if (isNewConversation) {
          // Update temp conversation với real ID
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === tempConvId
                ? { ...conv, id: data.conversationId, messages: [...conv.messages, aiMsg] }
                : conv
            )
          );
          setCurrentConversationId(data.conversationId);
        } else {
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === currentConversationId
                ? { ...conv, messages: [...conv.messages, aiMsg] }
                : conv
            )
          );
        }
      }
    } catch (error) {
      console.error("Chat Error:", error);
      toast.error("Đã xảy ra lỗi khi gửi tin nhắn");

      const errorMsg: Message = {
        id: "error-" + Date.now(),
        role: "assistant",
        content: "⚠️ **Lỗi kết nối:** Không thể gửi tin nhắn đến server.",
        timestamp: new Date(),
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === (currentConversationId || tempConvId)
            ? { ...conv, messages: [...conv.messages, errorMsg] }
            : conv
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* SIDEBAR */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-lg"
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-200">
              <button
                onClick={startNewConversation}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>Hội thoại mới</span>
              </button>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {isLoadingHistory ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Chưa có lịch sử chat</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <motion.button
                    key={conv.id}
                    onClick={() => loadConversation(conv.id)}
                    whileHover={{ x: 4 }}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all group relative ${
                      currentConversationId === conv.id
                        ? "bg-gradient-to-r from-purple-100 to-pink-100 shadow-md"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <MessageSquare className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        currentConversationId === conv.id ? "text-purple-600" : "text-gray-400"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm truncate ${
                          currentConversationId === conv.id ? "text-purple-900" : "text-gray-700"
                        }`}>
                          {conv.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {conv.createdAt.toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                      <button
                        onClick={(e) => deleteConversation(conv.id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-100 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </motion.button>
                ))
              )}
            </div>

            {/* Sidebar Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Bot className="w-4 h-4" />
                <span>{conversations.length} đoạn hội thoại</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-gray-900 mb-0">AI Assistant</h2>
                <p className="text-xs text-gray-500">
                  {currentConversation ? currentConversation.title : "Hội thoại mới"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {!currentConversation || currentConversation.messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-md">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-10 h-10 text-purple-500" />
                </div>
                <h3 className="text-gray-900 mb-2">Chào mừng đến với AI Assistant! 👋</h3>
                <p className="text-gray-500 mb-4">
                  Tôi có thể giúp bạn quản lý tasks, teams, và trả lời các câu hỏi về công việc.
                </p>
                <div className="grid grid-cols-1 gap-2 text-left">
                  <div className="p-3 bg-white rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">💡 "Có những task nào chưa làm?"</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">📊 "Tổng quan về team của tôi"</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">✅ "Tạo task mới cho dự án marketing"</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-6">
              {currentConversation.messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-4 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.role === "user"
                        ? "bg-blue-500"
                        : "bg-gradient-to-br from-purple-500 to-pink-500"
                    }`}
                  >
                    {message.role === "user" ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-white" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div className="flex-1 max-w-3xl">
                    <div
                      className={`rounded-2xl p-4 ${
                        message.role === "user"
                          ? "bg-blue-500 text-white rounded-tr-sm"
                          : "bg-white border border-gray-200 text-gray-900 rounded-tl-sm shadow-sm"
                      }`}
                    >
                      {message.role === "user" ? (
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                      ) : (
                        <div className="prose prose-sm max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {message.timestamp.toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Loading Indicator */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm p-4 shadow-sm">
                    <div className="flex gap-1">
                      <motion.div
                        className="w-2 h-2 bg-purple-500 rounded-full"
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-purple-500 rounded-full"
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.1 }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-purple-500 rounded-full"
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSendMessage} className="flex gap-3">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder="Nhập tin nhắn... (Enter để gửi, Shift+Enter để xuống dòng)"
                disabled={isLoading}
                rows={1}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
            <p className="text-xs text-gray-400 mt-2 text-center">
              AI có thể mắc lỗi. Hãy kiểm tra thông tin quan trọng.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}