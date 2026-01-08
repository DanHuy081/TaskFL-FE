import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  Trash2,
  Plus,
  MessageSquare,
  Menu,
  ChevronLeft,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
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

interface AIChatBotProps {
  onOpenTaskDetail?: (taskId: string) => void;  // 🔥 THÊM PROP
  onRefreshData?: () => void;  // 🔥 THÊM PROP ĐỂ REFRESH DATA KHI TẠO TASK THÀNH CÔNG
}

const API_BASE_URL = "https://draconially-tintometric-stevie.ngrok-free.dev/api/Chat";

export function AIChatBot({ onOpenTaskDetail, onRefreshData }: AIChatBotProps = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentConversation = conversations.find((c) => c.id === currentConversationId);

  // FETCH CONVERSATION HISTORY KHI MỞ POPUP
  useEffect(() => {
    if (isOpen && !isLoadingHistory && conversations.length === 0) {
      fetchConversationHistory();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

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
        console.log("📥 [AI POPUP] Loaded history:", data);

        if (data && data.length > 0) {
          const transformedConvs: Conversation[] = data.map((conv: any) => ({
            id: conv.conversationId || conv.id,
            title: conv.title || "Untitled",
            messages: [],
            createdAt: new Date(conv.createdAt),
          }));

          setConversations(transformedConvs);
          
          // Auto load conversation đầu tiên
          if (transformedConvs.length > 0) {
            await loadConversation(transformedConvs[0].id);
          }
        }
      }
    } catch (error) {
      console.error("❌ Error loading history:", error);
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

        const transformedMessages: Message[] = (data.messages || []).map((msg: any) => ({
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
        setShowSidebar(false);
      }
    } catch (error) {
      console.error("❌ Error loading conversation:", error);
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
    setShowSidebar(false);
    inputRef.current?.focus();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    setInputValue("");

    const isNewConversation = !currentConversationId;
    const tempConvId = currentConversationId || "temp-" + Date.now();

    const userMsg: Message = {
      role: "user",
      content: userText,
      timestamp: new Date(),
    };

    if (isNewConversation) {
      const newConv: Conversation = {
        id: tempConvId,
        title: userText.substring(0, 40) + (userText.length > 40 ? "..." : ""),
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
      const currentTeamId = localStorage.getItem("currentTeamId") || undefined;
      const currentSpaceId = localStorage.getItem("currentSpaceId") || undefined;
      const currentListId = localStorage.getItem("currentListId") || undefined;

      const res = await fetch(`${API_BASE_URL}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          conversationId: isNewConversation ? null : currentConversationId,
          message: userText,
          currentTeamId: currentTeamId,
          currentSpaceId: currentSpaceId,
          currentListId: currentListId,
        }),
      });

      if (!res.ok) throw new Error("Lỗi kết nối Server");

      const data = await res.json();

      const aiMsg: Message = {
        role: "assistant",
        content: data.reply || "Xin lỗi, tôi không thể trả lời lúc này.",
        timestamp: new Date(),
      };

      // 🔥 DETECT MESSAGE TẠO TASK THÀNH CÔNG VÀ TRIGGER REFRESH
      if (aiMsg.content.includes("✅ Đã tạo task thành công") || 
          aiMsg.content.includes("✅") || 
          aiMsg.content.toLowerCase().includes("task") && aiMsg.content.toLowerCase().includes("thành công")) {
        // Delay một chút để server xử lý xong
        setTimeout(() => {
          onRefreshData?.();
          toast.success("Dữ liệu đã được cập nhật!");
        }, 500);
      }

      if (data.conversationId) {
        if (isNewConversation) {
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
        role: "assistant",
        content: "⚠️ **Lỗi kết nối:** Không thể gửi tin nhắn đến server. Vui lòng thử lại sau.",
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

  // 🔥 CUSTOM MARKDOWN COMPONENTS
  const MarkdownComponents: any = {
    a: ({ href, children }: any) => {
      if (href && href.startsWith("task://")) {
        const taskId = href.replace("task://", "");
        return (
          <button 
            onClick={() => {
              onOpenTaskDetail?.(taskId);
              setIsOpen(false); // Đóng popup khi mở task
              onRefreshData?.(); // Refresh data khi tạo task thành công
            }}
            className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1 hover:bg-blue-50 px-1 rounded transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            {children}
          </button>
        );
      }
      return (
        <a 
          href={href} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-blue-500 underline hover:text-blue-700"
        >
          {children}</a>
      );
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full shadow-2xl flex items-center justify-center text-white z-50 hover:shadow-purple-300 transition-shadow"
          >
            <MessageCircle className="w-7 h-7" />
            <motion.div
              className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 w-[480px] h-[650px] bg-white rounded-2xl shadow-2xl flex z-50 overflow-hidden border border-gray-200"
          >
            {/* SIDEBAR (Slide from left) */}
            <AnimatePresence>
              {showSidebar && (
                <motion.div
                  initial={{ x: -240, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -240, opacity: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="w-60 bg-gray-50 border-r border-gray-200 flex flex-col absolute left-0 top-0 bottom-0 z-10"
                >
                  {/* Sidebar Header */}
                  <div className="p-3 border-b border-gray-200 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm text-gray-700 mb-0">Lịch sử chat</h4>
                      <button
                        onClick={() => setShowSidebar(false)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={startNewConversation}
                      className="w-full px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-md transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Chat mới</span>
                    </button>
                  </div>

                  {/* Conversations List */}
                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {isLoadingHistory ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
                      </div>
                    ) : conversations.length === 0 ? (
                      <div className="text-center py-6 px-3">
                        <MessageSquare className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-500">Chưa có chat</p>
                      </div>
                    ) : (
                      conversations.map((conv) => (
                        <button
                          key={conv.id}
                          onClick={() => loadConversation(conv.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-all group relative text-sm ${
                            currentConversationId === conv.id
                              ? "bg-purple-100"
                              : "hover:bg-gray-100"
                          }`}
                        >
                          <p className={`truncate text-xs ${
                            currentConversationId === conv.id ? "text-purple-900" : "text-gray-700"
                          }`}>
                            {conv.title}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {conv.createdAt.toLocaleDateString("vi-VN")}
                          </p>
                          <button
                            onClick={(e) => deleteConversation(conv.id, e)}
                            className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition-all"
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </button>
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* MAIN CHAT */}
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowSidebar(!showSidebar)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-white mb-0">AI Assistant</h3>
                    <p className="text-xs text-purple-100">
                      {conversations.length} đoạn chat
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
                {!currentConversation || currentConversation.messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="w-8 h-8 text-purple-500" />
                      </div>
                      <h4 className="text-gray-900 mb-2">Chào mừng! 👋</h4>
                      <p className="text-sm text-gray-500 max-w-xs">
                        Hãy hỏi tôi về tasks, teams, hoặc công việc của bạn!
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {currentConversation.messages.map((message, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`flex gap-3 ${
                          message.role === "user" ? "flex-row-reverse" : ""
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            message.role === "user"
                              ? "bg-blue-500"
                              : "bg-gradient-to-br from-purple-500 to-pink-500"
                          }`}
                        >
                          {message.role === "user" ? (
                            <User className="w-4 h-4 text-white" />
                          ) : (
                            <Bot className="w-4 h-4 text-white" />
                          )}
                        </div>

                        <div
                          className={`max-w-[75%] rounded-2xl p-3 ${
                            message.role === "user"
                              ? "bg-blue-500 text-white rounded-tr-sm"
                              : "bg-white border border-gray-200 text-gray-900 rounded-tl-sm shadow-sm"
                          }`}
                        >
                          {message.role === "user" ? (
                            <p className="text-sm whitespace-pre-wrap break-words">
                              {message.content}
                            </p>
                          ) : (
                            <div className="text-sm prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5">
                              <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
                                {message.content}
                              </ReactMarkdown>
                            </div>
                          )}
                          <p
                            className={`text-xs mt-1 ${
                              message.role === "user"
                                ? "text-blue-100"
                                : "text-gray-400"
                            }`}
                          >
                            {message.timestamp.toLocaleTimeString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </motion.div>
                    ))}

                    {isLoading && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-3"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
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
                  </>
                )}
              </div>

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Nhập tin nhắn..."
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    className="px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}