import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Paperclip, Upload, X, File, Download, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface Attachment {
  id: string;
  taskId: string;
  commentId: string | null;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedBy: string;
  dateUploaded: string;
}

interface AttachmentSectionProps {
  taskId: string;
  onAttachmentChange?: () => void;
}

export function AttachmentSection({ taskId, onAttachmentChange }: AttachmentSectionProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (taskId) {
      fetchAttachments();
    }
  }, [taskId]);

  const fetchAttachments = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Attachments/task/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Attachments loaded:", data);
        console.log("📊 Number of attachments:", data.length);
        
        // Map backend response to frontend interface
        const mappedAttachments = data.map((att: any) => ({
          id: att.attachmentId,           // Map attachmentId → id
          taskId: att.taskId,
          commentId: att.commentId,
          fileName: att.fileName,
          fileUrl: att.url,               // Map url → fileUrl
          fileSize: att.sizeBytes,        // Map sizeBytes → fileSize
          uploadedBy: att.uploadedBy,
          dateUploaded: att.dateAdded,    // Map dateAdded → dateUploaded
        }));
        
        console.log("✅ Mapped attachments:", mappedAttachments);
        setAttachments(mappedAttachments);
      } else {
        console.error("❌ Failed to load attachments");
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error("File quá lớn! Vui lòng chọn file dưới 10MB");
      return;
    }

    await uploadFile(file);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      // Validate required fields
      if (!userId) {
        toast.error("Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.");
        setIsUploading(false);
        return;
      }

      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append("File", file);
      formData.append("TaskId", taskId);
      // Don't append CommentId if null - let backend handle it as optional
      formData.append("UploadedBy", userId);

      // Debug log
      console.log("📤 Uploading file:", {
        fileName: file.name,
        fileSize: file.size,
        taskId: taskId,
        uploadedBy: userId,
      });

      // Debug FormData content
      console.log("📦 FormData entries:");
      for (let pair of formData.entries()) {
        console.log(`  ${pair[0]}:`, pair[1]);
      }

      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Attachments/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
            // DO NOT set Content-Type for FormData - browser will set it with boundary
          },
          body: formData,
        }
      );

      console.log("📥 Response status:", response.status);

      if (response.ok) {
        const result = await response.json();
        console.log("✅ Upload success:", result);
        toast.success(`📎 Đã tải lên "${file.name}"`);
        fetchAttachments(); // Refresh list
        onAttachmentChange?.();
      } else {
        const errorText = await response.text();
        console.error("❌ Upload failed:", response.status, errorText);
        toast.error(`Không thể tải file lên: ${errorText || response.status}`);
      }
    } catch (error) {
      console.error("❌ Error uploading file:", error);
      toast.error("Đã xảy ra lỗi khi tải file");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (attachmentId: string, fileName: string) => {
    if (!confirm(`Xóa file "${fileName}"?`)) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Attachments/${attachmentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        toast.success("Đã xóa file");
        fetchAttachments(); // Refresh list
        onAttachmentChange?.();
      } else {
        toast.error("Không thể xóa file");
      }
    } catch (error) {
      console.error("Error deleting attachment:", error);
      toast.error("Đã xảy ra lỗi khi xóa file");
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "pdf":
        return "📄";
      case "doc":
      case "docx":
        return "📝";
      case "xls":
      case "xlsx":
        return "📊";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "🖼️";
      case "zip":
      case "rar":
        return "📦";
      default:
        return "📎";
    }
  };

  const handleDownload = (fileUrl: string, fileName: string) => {
    console.log("🔗 Attempting to open file:", { fileUrl, fileName });
    
    // If fileUrl is relative path, prepend base URL
    let fullUrl = fileUrl;
    if (!fileUrl.startsWith("http")) {
      fullUrl = `https://draconially-tintometric-stevie.ngrok-free.dev${fileUrl.startsWith("/") ? "" : "/"}${fileUrl}`;
      console.log("🔗 Converted to full URL:", fullUrl);
    }
    
    // Open file in new tab
    window.open(fullUrl, "_blank");
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="w-4 h-4 text-gray-600" />
          <label className="text-sm text-gray-700">
            Attachments {attachments.length > 0 && `(${attachments.length})`}
          </label>
        </div>

        {/* Upload Button */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span>Đang tải...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Tải lên</span>
            </>
          )}
        </button>
      </div>

      {/* File Size Limit Info */}
      <p className="text-xs text-gray-400">Tối đa 10MB mỗi file</p>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && attachments.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
          <File className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-xs text-gray-400">Chưa có file đính kèm</p>
          <p className="text-xs text-gray-400 mt-1">
            Click "Tải lên" để thêm file
          </p>
        </div>
      )}

      {/* Attachments List */}
      {!isLoading && attachments.length > 0 && (
        <div className="space-y-2">
          <AnimatePresence>
            {attachments.map((attachment) => (
              <motion.div
                key={attachment.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg group hover:bg-gray-100 transition-colors"
              >
                {/* File Icon */}
                <div className="text-2xl flex-shrink-0">
                  {getFileIcon(attachment.fileName)}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 truncate">
                    {attachment.fileName}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                    <span>{formatFileSize(attachment.fileSize)}</span>
                    <span>•</span>
                    <span>
                      {new Date(attachment.dateUploaded).toLocaleDateString(
                        "vi-VN"
                      )}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {/* Download Button */}
                  {attachment.fileUrl && (
                    <button
                      onClick={() =>
                        handleDownload(attachment.fileUrl, attachment.fileName)
                      }
                      className="p-1.5 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Tải xuống"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(attachment.id, attachment.fileName)}
                    className="p-1.5 hover:bg-red-100 rounded-lg transition-colors"
                    title="Xóa"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}