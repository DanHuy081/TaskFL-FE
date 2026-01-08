import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  X,
  Circle,
  MoreHorizontal,
  Flag,
  Calendar,
  Clock,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Send,
  MessageSquare,
} from "lucide-react";
import { AssigneeSelector } from "./AssigneeSelector";
import { AttachmentSection } from "./AttachmentSection";
import { PrioritySelector } from "./PrioritySelector";
import { CalendarPicker } from "./CalendarPicker";
import { MentionInput } from "./MentionInput";
import { CommentText } from "./CommentText";
import { usePermissions } from "../utils/permissions";
import { toast } from "sonner@2.0.3";
import type { MentionData } from "../utils/mentions";

interface Task {
  id: string;
  listId: string | null;
  parentTaskId: string | null;
  name: string | null;
  description: string | null;
  status: string | null;
  priority: string | null;
  dueDate: string | null;
  startDate: string | null;
  timeEstimate: number | null;
  timeSpent: number | null;
  creatorId: string | null;
  dateCreated: string | null;
  dateUpdated: string | null;
  dateClosed: string | null;
  isArchived: boolean | null;
  url: string | null;
}

interface Comment {
  id: string;
  taskId: string;
  userId: string;
  commentText: string;
  dateCreated: string;
}

interface UserInfo {
  userId: string;
  username: string;
  fullName: string;
  email: string;
}

interface Checklist {
  checklistId: string;
  taskId: string;
  name: string;
  isCompleted: boolean;
  dateCreated: string;
  dateUpdated: string;
}

interface ChecklistItem {
  itemId: string;
  checklistId: string;
  name: string;
  isCompleted: boolean;
  dateCreated: string;
  dateUpdated: string;
}

interface TaskDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  onSave: () => void;
  teamId?: string;
  shouldHighlight?: boolean; // 🔥 THÊM FLAG ĐỂ HIGHLIGHT
}

export function TaskDetailDrawer({
  isOpen,
  onClose,
  task,
  onSave,
  teamId,
  shouldHighlight = false, // 🔥 DEFAULT FALSE
}: TaskDetailDrawerProps) {
  // 🔐 Load permissions
  const { permissions, isLoading: isLoadingPermissions } = usePermissions(teamId);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [status, setStatus] = useState("TO DO");
  const [dueDate, setDueDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isHighlighted, setIsHighlighted] = useState(false); // 🔥 HIGHLIGHT STATE
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const dueDatePickerRef = useRef<HTMLDivElement>(null);
  const startDatePickerRef = useRef<HTMLDivElement>(null);

  // 🔥 EFFECT ĐỂ TRIGGER HIGHLIGHT KHI shouldHighlight = true
  useEffect(() => {
    if (shouldHighlight && isOpen) {
      setIsHighlighted(true);
      // Turn off highlight after 1 second
      const timer = setTimeout(() => {
        setIsHighlighted(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [shouldHighlight, isOpen]);

  // Close calendar pickers when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dueDatePickerRef.current && !dueDatePickerRef.current.contains(event.target as Node)) {
        setShowDueDatePicker(false);
      }
      if (startDatePickerRef.current && !startDatePickerRef.current.contains(event.target as Node)) {
        setShowStartDatePicker(false);
      }
    };

    if (showDueDatePicker || showStartDatePicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDueDatePicker, showStartDatePicker]);

  // Comments state
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoadingComments, setIsLoadingComments] =
    useState(false);
  const [isPostingComment, setIsPostingComment] =
    useState(false);
  const mentionInputRef = useRef<{ submit: () => void }>(null);

  // User info state
  const [userInfoMap, setUserInfoMap] = useState<Record<string, UserInfo>>({});

  // API function to update task
  const updateTaskAPI = async (taskId: string, updates: Partial<Task>) => {
    try {
      const token = localStorage.getItem("token");
      
      const requestBody = {
        id: taskId,
        listId: task.listId,
        name: updates.name !== undefined ? updates.name : name,
        description: updates.description !== undefined ? updates.description : description,
        priority: updates.priority !== undefined ? updates.priority : priority,
        status: updates.status !== undefined ? updates.status : status,
        dueDate: updates.dueDate !== undefined ? updates.dueDate : (dueDate || null),
        startDate: updates.startDate !== undefined ? updates.startDate : (startDate || null),
        timeEstimate: task.timeEstimate,
        timeSpent: task.timeSpent,
        parentTaskId: task.parentTaskId,
        isArchived: task.isArchived || false,
        url: task.url,
      };

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${taskId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (response.ok) {
        // Refresh parent component
        onSave();
        return true;
      } else {
        const errorText = await response.text();
        console.error("Error updating task:", response.status, errorText);
        return false;
      }
    } catch (error) {
      console.error("Error updating task:", error);
      return false;
    }
  };

  // Handler for priority change
  const handlePriorityChange = async (newPriorityValue: string | null) => {
    // Update local state
    setPriority(newPriorityValue || "Normal");
    
    // Call API to update
    await updateTaskAPI(task.id, { priority: newPriorityValue });
  };

  // Subtasks/Checklists state
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [isLoadingChecklists, setIsLoadingChecklists] =
    useState(false);
  const [showChecklistInput, setShowChecklistInput] =
    useState(false);
  const [newChecklistName, setNewChecklistName] = useState("");
  const [isCreatingChecklist, setIsCreatingChecklist] =
    useState(false);
  const [expandedSubtasks, setExpandedSubtasks] =
    useState(true);
  const checklistInputRef = useRef<HTMLInputElement>(null);

  // ChecklistItems state
  const [checklistItems, setChecklistItems] = useState<Record<string, ChecklistItem[]>>({});
  const [expandedChecklists, setExpandedChecklists] = useState<Record<string, boolean>>({});
  const [showItemInput, setShowItemInput] = useState<Record<string, boolean>>({});
  const [newItemName, setNewItemName] = useState<Record<string, string>>({});
  const [isCreatingItem, setIsCreatingItem] = useState(false);

  useEffect(() => {
    if (isOpen && task) {
      // Reset all states when task changes
      setComments([]);
      setChecklists([]);
      setChecklistItems({});
      setExpandedChecklists({});
      
      setName(task.name || "");
      setDescription(task.description || "");
      setPriority(task.priority || "MEDIUM");
      setStatus(task.status || "TO DO");
      setDueDate(
        task.dueDate ? task.dueDate.split("T")[0] : "",
      );
      setStartDate(
        task.startDate ? task.startDate.split("T")[0] : "",
      );
      fetchComments();
      fetchChecklists();
      if (teamId) {
        fetchTeamMembers();
      }
    }
  }, [task?.id, isOpen, teamId]);

  const fetchComments = async () => {
    setIsLoadingComments(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/comment/task/${task.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setComments(data);
      } else {
        console.error("Failed to fetch comments");
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handlePostComment = async (formattedContent: string) => {
    if (!formattedContent.trim()) return;

    setIsPostingComment(true);
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId") || "unknown";

      console.log("📤 [COMMENT] Sending with mentions:", formattedContent);

      const requestBody = {
        taskId: task.id,
        userId: userId,
        commentText: formattedContent, // Already formatted with @[Name](Type:ID)
      };

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Comment`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (response.ok) {
        setNewComment("");
        fetchComments(); // Refresh comments
        toast.success("Đã gửi comment!");
      } else {
        const errorText = await response.text();
        console.error("Error posting comment:", errorText);
        toast.error("Không thể đăng comment. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error posting comment:", error);
      toast.error("Đã xảy ra lỗi khi đăng comment.");
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const token = localStorage.getItem("token");

      const requestBody = {
        id: task.id,
        listId: task.listId,
        name,
        description,
        priority,
        status,
        dueDate: dueDate || null,
        startDate: startDate || null,
        timeEstimate: task.timeEstimate,
        timeSpent: task.timeSpent,
        parentTaskId: task.parentTaskId,
        isArchived: task.isArchived || false,
        url: task.url,
      };

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${task.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (response.ok) {
        onSave();
        onClose();
      } else {
        const errorText = await response.text();
        console.error(
          "Error updating task:",
          response.status,
          errorText,
        );
        alert(`Không thể lưu task. Lỗi: ${response.status}`);
      }
    } catch (error) {
      console.error("Error saving task:", error);
      alert("Đã xảy ra lỗi khi lưu task.");
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  const getStatusColor = () => {
    switch (status) {
      case "TO DO":
        return "bg-gray-100 text-gray-700 border-gray-300";
      case "IN PROGRESS":
        return "bg-purple-100 text-purple-700 border-purple-300";
      case "COMPLETE":
        return "bg-green-100 text-green-700 border-green-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const fetchChecklists = async () => {
    setIsLoadingChecklists(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Checklists/task/${task.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setChecklists(data);
      } else {
        console.error("Failed to fetch checklists");
      }
    } catch (error) {
      console.error("Error fetching checklists:", error);
    } finally {
      setIsLoadingChecklists(false);
    }
  };

  const handleCreateChecklist = async () => {
    if (!newChecklistName.trim()) return;

    setIsCreatingChecklist(true);
    try {
      const token = localStorage.getItem("token");
      const userId =
        localStorage.getItem("userId") || "unknown";

      const requestBody = {
        taskId: task.id,
        userId: userId,
        name: newChecklistName.trim(),
        isCompleted: false,
      };

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Checklists`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (response.ok) {
        setNewChecklistName("");
        fetchChecklists(); // Refresh checklists
      } else {
        const errorText = await response.text();
        console.error("Error creating checklist:", errorText);
        alert("Không thể tạo checklist. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error creating checklist:", error);
      alert("Đã xảy ra lỗi khi tạo checklist.");
    } finally {
      setIsCreatingChecklist(false);
    }
  };

  const handleToggleChecklist = async (
    checklistId: string,
    isCompleted: boolean,
  ) => {
    try {
      const token = localStorage.getItem("token");

      const requestBody = {
        isCompleted: !isCompleted,
      };

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Checklists/${checklistId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (response.ok) {
        fetchChecklists(); // Refresh checklists
      } else {
        const errorText = await response.text();
        console.error(
          "Error updating checklist:",
          response.status,
          errorText,
        );
        alert(
          `Không thể cập nhật checklist. Lỗi: ${response.status}`,
        );
      }
    } catch (error) {
      console.error("Error updating checklist:", error);
      alert("Đã xảy ra lỗi khi cập nhật checklist.");
    }
  };

  const handleDeleteChecklist = async (checklistId: string) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Checklists/${checklistId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        fetchChecklists(); // Refresh checklists
      } else {
        const errorText = await response.text();
        console.error(
          "Error deleting checklist:",
          response.status,
          errorText,
        );
        alert(
          `Không thể xóa checklist. Lỗi: ${response.status}`,
        );
      }
    } catch (error) {
      console.error("Error deleting checklist:", error);
      alert("Đã xảy ra lỗi khi xóa checklist.");
    }
  };

  // ChecklistItems functions
  const fetchChecklistItems = async (checklistId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/ChecklistItems/${checklistId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setChecklistItems(prev => ({ ...prev, [checklistId]: data }));
      } else {
        console.error("Failed to fetch checklist items");
      }
    } catch (error) {
      console.error("Error fetching checklist items:", error);
    }
  };

  const handleToggleChecklistExpand = (checklistId: string) => {
    const isExpanded = expandedChecklists[checklistId];
    setExpandedChecklists(prev => ({ ...prev, [checklistId]: !isExpanded }));
    
    // Fetch items nếu chưa có data và đang expand
    if (!isExpanded && !checklistItems[checklistId]) {
      fetchChecklistItems(checklistId);
    }
  };

  const handleCreateChecklistItem = async (checklistId: string) => {
    const itemName = newItemName[checklistId]?.trim();
    if (!itemName) return;

    setIsCreatingItem(true);
    try {
      const token = localStorage.getItem("token");
      
      const requestBody = {
        checklistId: checklistId,
        name: itemName,
      };

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/ChecklistItems`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (response.ok) {
        setNewItemName(prev => ({ ...prev, [checklistId]: "" }));
        setShowItemInput(prev => ({ ...prev, [checklistId]: false }));
        fetchChecklistItems(checklistId); // Refresh items
      } else {
        const errorText = await response.text();
        console.error("Error creating checklist item:", errorText);
        alert("Không thể tạo item. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error creating checklist item:", error);
      alert("Đã xảy ra lỗi khi tạo item.");
    } finally {
      setIsCreatingItem(false);
    }
  };

  const handleToggleChecklistItem = async (itemId: string, checklistId: string) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/ChecklistItems/${itemId}/toggle`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        fetchChecklistItems(checklistId); // Refresh items
      } else {
        const errorText = await response.text();
        console.error("Error toggling checklist item:", errorText);
        alert("Không thể cập nhật item.");
      }
    } catch (error) {
      console.error("Error toggling checklist item:", error);
      alert("Đã xảy ra lỗi khi cập nhật item.");
    }
  };

  const handleDeleteChecklistItem = async (itemId: string, checklistId: string) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/ChecklistItems/${itemId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        fetchChecklistItems(checklistId); // Refresh items
      } else {
        const errorText = await response.text();
        console.error("Error deleting checklist item:", errorText);
        alert("Không thể xóa item.");
      }
    } catch (error) {
      console.error("Error deleting checklist item:", error);
      alert("Đã xảy ra lỗi khi xóa item.");
    }
  };

  const fetchTeamMembers = async () => {
    if (!teamId) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TeamMembers/team/${teamId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        // Map team members to userInfoMap
        const userMap: Record<string, UserInfo> = {};
        data.forEach((item: any) => {
          userMap[item.userId] = {
            userId: item.userId,
            username: item.userFLs?.username || "Unknown",
            fullName: item.userFLs?.fullName || item.userFLs?.username || "Unknown User",
            email: item.userFLs?.email || "No email",
          };
        });
        setUserInfoMap(prev => ({ ...prev, ...userMap }));
      } else {
        console.error("Failed to fetch team members");
      }
    } catch (error) {
      console.error("Error fetching team members:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop - Light blur instead of dark */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          // Only close if clicking directly on backdrop, not its children
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="absolute inset-0 bg-gray-100/80 backdrop-blur-sm"
      />

      {/* Side Drawer */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{
          type: "spring",
          damping: 30,
          stiffness: 300,
        }}
        className={`relative ml-auto w-full max-w-4xl bg-white shadow-2xl flex transition-all duration-300 ${
          isHighlighted ? "ring-4 ring-yellow-400 ring-opacity-70" : ""
        }`}
      >
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center gap-2">
                <Circle className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">
                  Task
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <MoreHorizontal className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Main Content - Scrollable */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-[1fr_300px]">
              {/* Left Column - Task Details */}
              <div className="p-6 border-r border-gray-100">
                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  {/* Task Name */}
                  <div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Tên task..."
                      className="w-full text-2xl px-0 py-2 border-0 focus:outline-none focus:ring-0 bg-transparent placeholder-gray-300"
                      required
                    />
                  </div>

                  {/* Quick Fields */}
                  <div className="space-y-3">
                    {/* Status */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 w-32 text-sm text-gray-600">
                        <Circle className="w-4 h-4" />
                        <span>Status</span>
                      </div>
                      <select
                        value={status}
                        onChange={(e) =>
                          setStatus(e.target.value)
                        }
                        className={`px-3 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor()}`}
                      >
                        <option value="TO DO">TO DO</option>
                        <option value="IN PROGRESS">
                          IN PROGRESS
                        </option>
                        <option value="COMPLETE">
                          COMPLETE
                        </option>
                      </select>
                    </div>

                    {/* Priority */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 w-32 text-sm text-gray-600">
                        <Flag className="w-4 h-4" />
                        <span>Priority</span>
                      </div>
                      <PrioritySelector
                        taskId={task.id}
                        currentPriority={priority}
                        onPriorityChange={handlePriorityChange}
                      />
                    </div>

                    {/* Due Date */}
                    <div className="flex items-center gap-3 relative" ref={dueDatePickerRef}>
                      <div className="flex items-center gap-2 w-32 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Due date</span>
                      </div>
                      <button
                        onClick={() => setShowDueDatePicker(!showDueDatePicker)}
                        className="px-4 py-2 rounded-lg border-2 border-gray-200 text-sm hover:border-purple-300 transition-all bg-white min-w-[180px] text-left flex items-center gap-2"
                      >
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className={dueDate ? "text-gray-900" : "text-gray-400"}>
                          {dueDate ? new Date(dueDate).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          }) : "Select date"}
                        </span>
                      </button>
                      {showDueDatePicker && (
                        <div className="absolute left-32 top-full mt-2 z-50">
                          <CalendarPicker
                            selectedDate={dueDate || undefined}
                            onSelectDate={(date) => {
                              setDueDate(date);
                              setShowDueDatePicker(false);
                            }}
                            onClear={() => setDueDate("")}
                            onClose={() => setShowDueDatePicker(false)}
                          />
                        </div>
                      )}
                    </div>

                    {/* Start Date */}
                    <div className="flex items-center gap-3 relative" ref={startDatePickerRef}>
                      <div className="flex items-center gap-2 w-32 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>Start date</span>
                      </div>
                      <button
                        onClick={() => setShowStartDatePicker(!showStartDatePicker)}
                        className="px-4 py-2 rounded-lg border-2 border-gray-200 text-sm hover:border-purple-300 transition-all bg-white min-w-[180px] text-left flex items-center gap-2"
                      >
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className={startDate ? "text-gray-900" : "text-gray-400"}>
                          {startDate ? new Date(startDate).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          }) : "Select date"}
                        </span>
                      </button>
                      {showStartDatePicker && (
                        <div className="absolute left-32 top-full mt-2 z-50">
                          <CalendarPicker
                            selectedDate={startDate || undefined}
                            onSelectDate={(date) => {
                              setStartDate(date);
                              setShowStartDatePicker(false);
                            }}
                            onClear={() => setStartDate("")}
                            onClose={() => setShowStartDatePicker(false)}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Subtasks Section */}
                  <div className="border-t border-gray-200 pt-6">
                    <div className="flex items-center justify-between mb-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSubtasks(!expandedSubtasks)
                        }
                        className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900 transition-colors"
                      >
                        {expandedSubtasks ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                        <span>Subtasks</span>
                        {checklists.length > 0 && (
                          <span className="text-xs text-gray-500">
                            (
                            {
                              checklists.filter(
                                (c) => c.isCompleted,
                              ).length
                            }
                            /{checklists.length})
                          </span>
                        )}
                      </button>

                      {expandedSubtasks && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowChecklistInput(true)
                          }
                          className="text-sm text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add subtask</span>
                        </button>
                      )}
                    </div>

                    {expandedSubtasks && (
                      <div className="space-y-2">
                        {isLoadingChecklists ? (
                          <div className="text-center py-4">
                            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                          </div>
                        ) : (
                          <>
                            {checklists.map((checklist) => (
                              <div key={checklist.checklistId} className="border border-gray-200 rounded-lg p-3 bg-white">
                                {/* Checklist Header */}
                                <div className="flex items-center gap-3 group">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleChecklistExpand(checklist.checklistId)}
                                    className="p-0.5 hover:bg-gray-100 rounded transition-colors"
                                  >
                                    {expandedChecklists[checklist.checklistId] ? (
                                      <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                                    ) : (
                                      <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                                    )}
                                  </button>
                                  <input
                                    type="checkbox"
                                    checked={checklist.isCompleted}
                                    onChange={() =>
                                      handleToggleChecklist(
                                        checklist.checklistId,
                                        checklist.isCompleted,
                                      )
                                    }
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                  />
                                  <span
                                    className={`flex-1 text-sm ${checklist.isCompleted ? "text-gray-400 line-through" : "text-gray-700"}`}
                                  >
                                    {checklist.name}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteChecklist(
                                        checklist.checklistId,
                                      )
                                    }
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded transition-all"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                  </button>
                                </div>

                                {/* ChecklistItems */}
                                {expandedChecklists[checklist.checklistId] && (
                                  <div className="mt-3 ml-6 space-y-1.5">
                                    {checklistItems[checklist.checklistId]?.map((item) => (
                                      <motion.div
                                        key={item.itemId}
                                        initial={{ opacity: 0, x: -5 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="flex items-center gap-2 group/item py-1.5 px-2 rounded hover:bg-gray-50 transition-colors"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={item.isCompleted}
                                          onChange={() =>
                                            handleToggleChecklistItem(
                                              item.itemId,
                                              checklist.checklistId,
                                            )
                                          }
                                          className="w-3.5 h-3.5 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
                                        />
                                        <span
                                          className={`flex-1 text-xs ${item.isCompleted ? "text-gray-400 line-through" : "text-gray-600"}`}
                                        >
                                          {item.name}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDeleteChecklistItem(
                                              item.itemId,
                                              checklist.checklistId,
                                            )
                                          }
                                          className="opacity-0 group-hover/item:opacity-100 p-0.5 hover:bg-red-50 rounded transition-all"
                                        >
                                          <Trash2 className="w-3 h-3 text-red-400" />
                                        </button>
                                      </motion.div>
                                    ))}

                                    {/* Add Item Input */}
                                    {showItemInput[checklist.checklistId] ? (
                                      <motion.div
                                        initial={{ opacity: 0, y: -3 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-2 p-1.5 border border-green-300 rounded bg-green-50"
                                      >
                                        <input
                                          type="text"
                                          value={newItemName[checklist.checklistId] || ""}
                                          onChange={(e) =>
                                            setNewItemName(prev => ({
                                              ...prev,
                                              [checklist.checklistId]: e.target.value,
                                            }))
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter" && !e.shiftKey) {
                                              e.preventDefault();
                                              handleCreateChecklistItem(checklist.checklistId);
                                            }
                                            if (e.key === "Escape") {
                                              setShowItemInput(prev => ({
                                                ...prev,
                                                [checklist.checklistId]: false,
                                              }));
                                              setNewItemName(prev => ({
                                                ...prev,
                                                [checklist.checklistId]: "",
                                              }));
                                            }
                                          }}
                                          placeholder="Nhập tên item..."
                                          className="flex-1 px-2 py-1 text-xs border-0 bg-white rounded focus:outline-none focus:ring-1 focus:ring-green-500"
                                          autoFocus
                                          disabled={isCreatingItem}
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleCreateChecklistItem(checklist.checklistId)}
                                          disabled={!newItemName[checklist.checklistId]?.trim() || isCreatingItem}
                                          className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                                        >
                                          {isCreatingItem ? "..." : "Add"}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setShowItemInput(prev => ({
                                              ...prev,
                                              [checklist.checklistId]: false,
                                            }));
                                            setNewItemName(prev => ({
                                              ...prev,
                                              [checklist.checklistId]: "",
                                            }));
                                          }}
                                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                                        >
                                          <X className="w-3 h-3 text-gray-600" />
                                        </button>
                                      </motion.div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setShowItemInput(prev => ({
                                            ...prev,
                                            [checklist.checklistId]: true,
                                          }))
                                        }
                                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors py-1 px-2"
                                      >
                                        <Plus className="w-3 h-3" />
                                        <span>Add item</span>
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}

                            {showChecklistInput && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-2 p-2 border border-blue-300 rounded-lg bg-blue-50"
                              >
                                <input
                                  ref={checklistInputRef}
                                  type="text"
                                  value={newChecklistName}
                                  onChange={(e) =>
                                    setNewChecklistName(
                                      e.target.value,
                                    )
                                  }
                                  onKeyDown={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      !e.shiftKey
                                    ) {
                                      e.preventDefault();
                                      handleCreateChecklist();
                                      setShowChecklistInput(
                                        false,
                                      );
                                    }
                                    if (e.key === "Escape") {
                                      setShowChecklistInput(
                                        false,
                                      );
                                      setNewChecklistName("");
                                    }
                                  }}
                                  placeholder="Nhập tên subtask..."
                                  className="flex-1 px-3 py-1.5 text-sm border-0 bg-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  autoFocus
                                  disabled={isCreatingChecklist}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleCreateChecklist();
                                    setShowChecklistInput(
                                      false,
                                    );
                                  }}
                                  disabled={
                                    !newChecklistName.trim() ||
                                    isCreatingChecklist
                                  }
                                  className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {isCreatingChecklist
                                    ? "..."
                                    : "Add"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowChecklistInput(
                                      false,
                                    );
                                    setNewChecklistName("");
                                  }}
                                  className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                                >
                                  <X className="w-4 h-4 text-gray-600" />
                                </button>
                              </motion.div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      Mô tả
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) =>
                        setDescription(e.target.value)
                      }
                      placeholder="Thêm mô tả chi tiết..."
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                    />
                  </div>

                  {/* Save Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSaving || !name.trim()}
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm"
                    >
                      {isSaving
                        ? "Đang lưu..."
                        : "Lưu thay đổi"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column - Activity */}
              <div className="p-6 bg-gray-50 flex flex-col h-full">
                {/* Assignees Section */}
                {teamId && (
                  <div className="mb-6">
                    <AssigneeSelector
                      taskId={task.id}
                      teamId={teamId}
                      assignees={[]}
                      taskName={name}
                      onAssigneesChange={() => {
                        // Refresh task data if needed
                        onSave();
                      }}
                    />
                  </div>
                )}

                {/* Attachments Section */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <AttachmentSection
                    taskId={task.id}
                    onAttachmentChange={() => {
                      // Refresh task data if needed
                      onSave();
                    }}
                  />
                </div>

                <h3 className="text-sm mb-4 text-gray-700">
                  Activity
                </h3>

                {/* Comments List */}
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 max-h-[calc(100vh-300px)]">
                  {isLoadingComments ? (
                    <div className="text-center py-4">
                      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                  ) : comments.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">
                        Chưa có comment nào
                      </p>
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-3"
                      >
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-xs">
                            {comment.userId[0]?.toUpperCase() ||
                              "U"}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="bg-white rounded-lg p-3 shadow-sm">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm text-gray-900">
                                {userInfoMap[comment.userId]?.fullName || comment.userId}
                              </span>
                              <span className="text-xs text-gray-400">
                                {formatTime(
                                  comment.dateCreated,
                                )}
                              </span>
                            </div>
                            <CommentText 
                              text={comment.commentText}
                              onUserClick={(userId) => {
                                console.log("🔍 [MENTION] Clicked user:", userId);
                                toast.info(`Xem profile: ${userInfoMap[userId]?.fullName || userId}`);
                                // TODO: Navigate to user profile or show user details
                              }}
                              onTaskClick={(taskId) => {
                                console.log("🔍 [MENTION] Clicked task:", taskId);
                                toast.info(`Mở task: ${taskId}`);
                                // TODO: Open task detail in new drawer or navigate
                              }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Comment Input */}
                <div className="border-t border-gray-200 pt-4 mt-auto">
                  <div className="flex gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs">
                        {localStorage
                          .getItem("userId")?.[0]
                          ?.toUpperCase() || "U"}
                      </span>
                    </div>
                    <div className="flex-1">
                      <MentionInput
                        ref={mentionInputRef}
                        value={newComment}
                        onChange={setNewComment}
                        onSubmit={(formattedContent, mentions) => {
                          console.log("✅ [MENTION INPUT] Formatted:", formattedContent);
                          handlePostComment(formattedContent);
                        }}
                        placeholder="Viết comment... (gõ @ để tag)"
                        disabled={isPostingComment}
                      />
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => {
                            mentionInputRef.current?.submit();
                          }}
                          disabled={
                            !newComment.trim() ||
                            isPostingComment
                          }
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {isPostingComment
                              ? "Đang gửi..."
                              : "Gửi"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}