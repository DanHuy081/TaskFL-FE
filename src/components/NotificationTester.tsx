import { useState } from "react";
import { motion } from "motion/react";
import { Send, Plus, X } from "lucide-react";

interface NotificationTesterProps {
  userId: string;
}

export function NotificationTester({ userId }: NotificationTesterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("INFO");
  const [isSending, setIsSending] = useState(false);

  const createNotification = async () => {
    if (!title.trim() || !message.trim()) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setIsSending(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Notification",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            userId: userId,
            title: title,
            message: message,
            type: type,
            isRead: false,
          }),
        }
      );

      if (response.ok) {
        alert("✅ Tạo thông báo thành công!");
        setTitle("");
        setMessage("");
        setType("INFO");
        setIsOpen(false);
      } else {
        const errorText = await response.text();
        alert(`❌ Lỗi: ${errorText}`);
      }
    } catch (error) {
      console.error("Error creating notification:", error);
      alert("❌ Đã xảy ra lỗi khi tạo thông báo!");
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all z-40"
        title="Test Notification"
      >
        <Plus className="w-6 h-6" />
      </button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="fixed bottom-6 right-6 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-40 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-500">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-semibold">Tạo Test Notification</h3>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      {/* Form */}
      <div className="p-4 space-y-3">
        <div>
          <label className="block text-xs text-gray-600 mb-1">Tiêu đề</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Task mới được giao"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-600 mb-1">Nội dung</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ví dụ: Bạn được giao task 'Hoàn thành báo cáo'"
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-600 mb-1">Loại</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="INFO">Info</option>
            <option value="SUCCESS">Success</option>
            <option value="WARNING">Warning</option>
            <option value="ERROR">Error</option>
          </select>
        </div>

        <button
          onClick={createNotification}
          disabled={isSending}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span>{isSending ? "Đang gửi..." : "Tạo thông báo"}</span>
        </button>
      </div>

      {/* Note */}
      <div className="p-3 bg-yellow-50 border-t border-yellow-100">
        <p className="text-xs text-yellow-800">
          💡 <strong>Lưu ý:</strong> Đây là tool test. Notification sẽ được tạo
          cho user hiện tại.
        </p>
      </div>
    </motion.div>
  );
}
