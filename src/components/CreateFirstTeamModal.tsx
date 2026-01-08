import { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, Users } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface CreateFirstTeamModalProps {
  onTeamCreated: () => void;
}

export function CreateFirstTeamModal({ onTeamCreated }: CreateFirstTeamModalProps) {
  const [teamName, setTeamName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!teamName.trim()) {
      toast.error('Vui lòng nhập tên Workspace');
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      
      // 1. CHỈ GỌI API NÀY LÀ ĐỦ
      const response = await fetch("https://draconially-tintometric-stevie.ngrok-free.dev/api/Teams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify({
          name: teamName,
          description: description
        })
      });

      if (!response.ok) throw new Error("Failed to create team");

      // --- XÓA ĐOẠN GỌI API TEAMMEMBERS Ở ĐÂY NẾU CÓ ---
      // Backend đã tự động add member rồi, không cần gọi nữa.

      toast.success("Tạo Workspace thành công!");
      onTeamCreated(); // Gọi callback để Dashboard reload lại

    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-white">Chào mừng!</h2>
              <p className="text-white/90">Tạo Workspace đầu tiên</p>
            </div>
          </div>
          <p className="text-white/80">
            Workspace giúp bạn tổ chức các dự án và làm việc nhóm hiệu quả hơn.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label htmlFor="teamName" className="block text-gray-700 mb-2">
              Tên Workspace <span className="text-red-500">*</span>
            </label>
            <input
              id="teamName"
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="VD: Công ty ABC, Dự án Marketing..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              disabled={isLoading}
              autoFocus
            />
          </div>

          <div className="mb-6">
            <label htmlFor="description" className="block text-gray-700 mb-2">
              Mô tả (Tùy chọn)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn về workspace này..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !teamName.trim()}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Đang tạo...</span>
              </>
            ) : (
              <span>Tạo Workspace</span>
            )}
          </button>

          <p className="text-gray-500 mt-4 text-center">
            Bạn có thể tạo thêm Workspace sau hoặc tham gia Workspace của người khác.
          </p>
        </form>
      </motion.div>
    </div>
  );
}
