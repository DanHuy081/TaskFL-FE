import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Search,
  Settings,
  HelpCircle,
  List as ListIcon,
  LayoutGrid,
  Calendar as CalendarIcon,
  BarChart3,
  Plus,
  Filter,
  SlidersHorizontal,
  User,
  MoreHorizontal,
  X,
  Edit2,
  Trash2,
  Calendar,
  Flag,
  MessageSquare,
  Paperclip,
  Link,
  Tag,
  UserPlus,
  ChevronDown,
  ChevronRight,
  Circle,
  CheckCircle2,
  Clock,
  Send,
  LogOut,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { CalendarView } from "./CalendarView";
import { NotificationPanel } from "./NotificationPanel";
import { NotificationTester } from "./NotificationTester";
import { TaskFilter, FilterOptions } from "./TaskFilter";
import { FilterBadges } from "./FilterBadges";
import { CalendarPicker } from "./CalendarPicker";
import {
  MobileTaskHeader,
  MobileTabs,
  MobileBoardColumn,
  MobileListGroup,
  MobileEmptyState,
} from "./MobileOptimizedTaskView";
import { usePermissions } from "../utils/permissions";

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
  assignees?: Assignee[];
}

interface Assignee {
  userId: string;
  username: string;
  email: string;
  fullname: string;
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

interface ListItem {
  spaceId: string;
  teamId: string;
  name: string;
  description: string;
  color: string;
  dateCreated: string;
}

interface Team {
  teamId: string;
  name: string;
  description: string;
  dateCreated: string;
}

interface TaskViewProps {
  selectedView: string;
  currentTeam: Team | null;
  taskDetailTaskId?: string | null;  // 🔥 THÊM PROP
  setTaskDetailTaskId?: (id: string | null) => void;  // 🔥 THÊM SETTER
  onRefreshRequest?: () => void;  // 🔥 THÊM PROP ĐỂ NHẬN REFRESH REQUEST TỪ PARENT
  onBack?: () => void;  // 🔥 THÊM PROP BACK BUTTON
}

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  moveTask: (taskId: string, newStatus: string) => void;
  onRefresh?: (taskId: string) => void;
  canEdit: boolean;  // ✅ PERMISSION: Có thể edit task
  canDelete: boolean;  // ✅ PERMISSION: Có thể xóa task
  canChangeDates: boolean;  // ✅ PERMISSION: Có thể đổi due date
  canDragDrop: boolean;  // ✅ PERMISSION: Có thể kéo thả
}

interface ColumnProps {
  status: string;
  label: string;
  tasks: Task[];
  isAddingTask: boolean;
  onAddTask: (status: string) => void;
  onCancelAdd: () => void;
  onCreateTask: (name: string, status: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  moveTask: (taskId: string, newStatus: string) => void;
  onRefresh?: (taskId: string) => void;
  canEdit: boolean;  // ✅ PERMISSION
  canDelete: boolean;  // ✅ PERMISSION
  canChangeDates: boolean;  // ✅ PERMISSION
  canDragDrop: boolean;  // ✅ PERMISSION
  canCreateTasks: boolean;  // ✅ PERMISSION: Có thể tạo task
}

const ITEM_TYPE = "TASK";

// Quick Add Task Form Component
interface QuickAddFormProps {
  status: string;
  onCancel: () => void;
  onCreate: (name: string, status: string) => void;
}

function QuickAddForm({ status, onCancel, onCreate }: QuickAddFormProps) {
  const [name, setName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name.trim(), status);
      setName("");
      onCancel();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-white rounded-lg p-3 shadow-md border border-gray-200"
    >
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-2 mb-3">
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Task Name..."
            className="flex-1 px-3 py-2 text-sm border-0 focus:outline-none focus:ring-0 bg-transparent"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>

        {/* Quick Actions */}
        <div className="space-y-1.5">
          <button
            type="button"
            className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add assignee</span>
          </button>
          <button
            type="button"
            className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Add dates</span>
          </button>
          <button
            type="button"
            className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Add priority</span>
          </button>
          <button
            type="button"
            className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded transition-colors"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Add tag</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
}

// Task Card Component với Drag
function TaskCard({ task, onEdit, onDelete, moveTask, onRefresh, canEdit, canDelete, canChangeDates, canDragDrop }: TaskCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoadingChecklists, setIsLoadingChecklists] = useState(false);
  const [checklistItems, setChecklistItems] = useState<Record<string, ChecklistItem[]>>({});
  const [assignees, setAssignees] = useState<Assignee[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDueDate, setTempDueDate] = useState("");
  const datePickerRef = useRef<HTMLDivElement>(null);

  // ✅ CHỈ ENABLE DRAG NẾU CÓ PERMISSION
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ITEM_TYPE,
    item: { taskId: task.id, currentStatus: task.status },
    canDrag: canDragDrop,  // ✅ DISABLE DRAG NẾU KHÔNG CÓ QUYỀN
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [canDragDrop, task.id, task.status]);

  // Fetch assignees when component mounts
  useEffect(() => {
    fetchAssignees();
  }, [task.id]);

  // Fetch checklists when expanded
  useEffect(() => {
    if (isExpanded && checklists.length === 0) {
      fetchChecklists();
    }
  }, [isExpanded]);

  // Close date picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };

    if (showDatePicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDatePicker]);

  const fetchAssignees = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/task/${task.id}/assignees`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Map API response to Assignee interface
        // New API returns: [{ userId, taskId, assignedAt, user: { userId, fullName, email, ... } }]
        const mappedAssignees: Assignee[] = data.map((item: any) => {
          const userInfo = item.user;
          return {
            userId: item.userId,
            username: userInfo?.email?.split('@')[0] || "Unknown",
            email: userInfo?.email || "",
            fullname: userInfo?.fullName || userInfo?.username || "Unknown",
          };
        });
        setAssignees(mappedAssignees);
      }
    } catch (error) {
      console.error("Error fetching assignees:", error);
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
        // Fetch items for each checklist
        data.forEach((checklist: Checklist) => {
          fetchChecklistItems(checklist.checklistId);
        });
      }
    } catch (error) {
      console.error("Error fetching checklists:", error);
    } finally {
      setIsLoadingChecklists(false);
    }
  };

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
      }
    } catch (error) {
      console.error("Error fetching checklist items:", error);
    }
  };

  const getPriorityColor = () => {
    switch (task.priority?.toUpperCase()) {
      case "HIGH":
      case "URGENT":
        return "bg-gradient-to-r from-red-500 to-pink-500";
      case "MEDIUM":
      case "NORMAL":
        return "bg-gradient-to-r from-yellow-500 to-orange-500";
      case "LOW":
        return "bg-gradient-to-r from-green-500 to-emerald-500";
      default:
        return "bg-gray-400";
    }
  };

  const getTotalChecklistItems = () => {
    return checklists.reduce((total, checklist) => {
      return total + (checklistItems[checklist.checklistId]?.length || 0);
    }, 0);
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  const getColorForUser = (userId: string) => {
    const colors = [
      "bg-blue-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-indigo-500",
      "bg-teal-500",
    ];
    const index = userId.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const formatDueDate = (dateString: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    if (compareDate.getTime() === today.getTime()) {
      return "Today";
    } else if (compareDate.getTime() === tomorrow.getTime()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  };

  const getDueDateStatus = (dateString: string | null) => {
    if (!dateString) return null;
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { color: "text-red-500", bg: "bg-red-50", label: "Overdue" };
    } else if (diffDays === 0) {
      return { color: "text-orange-500", bg: "bg-orange-50", label: "Today" };
    } else if (diffDays <= 3) {
      return { color: "text-yellow-600", bg: "bg-yellow-50", label: "Soon" };
    } else {
      return { color: "text-gray-600", bg: "bg-gray-50", label: "Upcoming" };
    }
  };

  const updateDueDate = async (newDueDate: string) => {
    try {
      const token = localStorage.getItem("token");
      
      const newDueDateISO = newDueDate ? new Date(newDueDate).toISOString() : null;
      setShowDatePicker(false);
      
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${task.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            ...task,
            dueDate: newDueDateISO,
          }),
        }
      );

      if (response.ok) {
        // ✅ REFRESH TASK TO GET LATEST DATA
        if (onRefresh) {
          onRefresh(task.id);
        }
      } else {
        console.error("Failed to update due date");
      }
    } catch (error) {
      console.error("Error updating due date:", error);
    }
  };

  return (
    <div>
      <motion.div
        ref={canDragDrop ? (drag as any) : null}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        whileHover={{ y: canDragDrop ? -2 : 0 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onEdit(task)}
        className={`bg-white rounded-2xl p-4 shadow-md border border-gray-100 transition-all duration-200 group active:scale-[0.98] ${
          canDragDrop ? "cursor-pointer hover:shadow-xl" : "cursor-default"
        } ${
          isDragging ? "opacity-40 shadow-xl scale-105 rotate-2" : ""
        } ${
          !canDragDrop ? "border-gray-200" : ""
        }`}
      >
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-base font-medium text-gray-900 flex-1 pr-2">{task.name || "Untitled Task"}</h3>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity text-[rgb(156,195,89)]"
            >
              <MoreHorizontal className="w-3.5 h-3.5 text-gray-400" />
            </button>
            
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className="absolute right-0 top-full mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden"
                >
                  {/* ✅ CHỈ HIỂN THỊ NẾU CÓ QUYỀN EDIT */}
                  {canEdit && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(task);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  )}
                  {/* ✅ CHỈ HIỂN THỊ NẾU CÓ QUYỀN DELETE */}
                  {canDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(task.id);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  )}
                  {/* ✅ HIỂN THỊ THÔNG BÁO NẾU KHÔNG CÓ QUYỀN */}
                  {!canEdit && !canDelete && (
                    <div className="px-3 py-4 text-xs text-gray-500 text-center">
                      <Lock className="w-4 h-4 mx-auto mb-1 text-gray-400" />
                      <p>Bạn không có quyền chỉnh sửa</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        {/* Description Preview */}
        {task.description && (
          <p className="text-xs text-gray-500 mb-2 line-clamp-2">
            {task.description}
          </p>
        )}
        
        {/* Task Meta Info */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1.5">
            {/* Assignee Avatars */}
            {assignees.length > 0 && (
              <div className="flex -space-x-1">
                {assignees.slice(0, 3).map((assignee) => (
                  <div
                    key={assignee.userId}
                    className={`w-6 h-6 rounded-full ${getColorForUser(
                      assignee.userId
                    )} flex items-center justify-center border-2 border-white`}
                    title={assignee.fullname || assignee.username}
                  >
                    <span className="text-white text-[10px]">
                      {getInitials(assignee.fullname || assignee.username)}
                    </span>
                  </div>
                ))}
                {assignees.length > 3 && (
                  <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center border-2 border-white">
                    <span className="text-gray-600 text-[10px]">
                      +{assignees.length - 3}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Action Icons */}
          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
            </button>
            <div className="relative" ref={datePickerRef}>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (!canChangeDates) return; // ✅ BLOCK NẾU KHÔNG CÓ QUYỀN
                  setShowDatePicker(!showDatePicker);
                  setTempDueDate(task.dueDate ? task.dueDate.split("T")[0] : "");
                }}
                disabled={!canChangeDates}  // ✅ DISABLE BUTTON
                className={`flex items-center gap-1 transition-colors ${
                  !canChangeDates 
                    ? "text-gray-300 cursor-not-allowed" 
                    : task.dueDate
                    ? getDueDateStatus(task.dueDate)?.color || "text-gray-600"
                    : "text-gray-400 hover:text-gray-600"
                }`}
                title={!canChangeDates ? "Bạn không có quyền thay đổi ngày tháng" : ""}
              >
                <Calendar className="w-3.5 h-3.5" />
                {!canChangeDates && <Lock className="w-2.5 h-2.5" />}
                {task.dueDate && (
                  <span className="text-xs">
                    {formatDueDate(task.dueDate)}
                  </span>
                )}
              </button>

              {/* Calendar Picker Popup */}
              <AnimatePresence>
                {showDatePicker && (
                  <div ref={datePickerRef} className="absolute right-0 top-full mt-2 z-50">
                    <CalendarPicker
                      selectedDate={task.dueDate || undefined}
                      onSelectDate={(date) => {
                        updateDueDate(date);
                        setShowDatePicker(false);
                      }}
                      onClear={() => updateDueDate("")}
                      onClose={() => setShowDatePicker(false)}
                    />
                  </div>
                )}
              </AnimatePresence>
            </div>
            <button 
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Link className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Subtasks Toggle */}
        {checklists.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="flex items-center gap-1.5 mt-2 text-xs text-gray-600 hover:text-gray-800 transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
            <span>{getTotalChecklistItems()} subtask{getTotalChecklistItems() !== 1 ? 's' : ''}</span>
          </button>
        )}
      </motion.div>

      {/* Subtask Cards (Expanded) */}
      <AnimatePresence>
        {isExpanded && checklists.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="ml-6 mt-2 space-y-2"
          >
            {isLoadingChecklists ? (
              <div className="text-center py-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : (
              checklists.map((checklist) => (
                <motion.div
                  key={checklist.checklistId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-gray-50 rounded-lg p-2.5 border border-gray-200"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checklist.isCompleted}
                      onClick={(e) => e.stopPropagation()}
                      readOnly
                      className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600"
                    />
                    <span className={`text-xs flex-1 ${checklist.isCompleted ? "text-gray-400 line-through" : "text-gray-700"}`}>
                      {checklist.name}
                    </span>
                  </div>

                  {/* Checklist Items */}
                  {checklistItems[checklist.checklistId] && checklistItems[checklist.checklistId].length > 0 && (
                    <div className="ml-5 mt-1.5">
                      <div className="flex items-center gap-1.5">
                        <Link className="w-2.5 h-2.5 text-gray-400" />
                        <span className="text-[10px] text-gray-500">
                          {checklistItems[checklist.checklistId].filter(i => i.isCompleted).length}/
                          {checklistItems[checklist.checklistId].length} subtask
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Column Component với Drop
function Column({ 
  status, 
  label, 
  tasks, 
  isAddingTask, 
  onAddTask, 
  onCancelAdd, 
  onCreateTask,
  onEdit, 
  onDelete, 
  moveTask,
  onRefresh,
  canEdit,
  canDelete,
  canChangeDates,
  canDragDrop,
  canCreateTasks
}: ColumnProps) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ITEM_TYPE,
    drop: (item: { taskId: string; currentStatus: string }) => {
      if (item.currentStatus !== status) {
        moveTask(item.taskId, status);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  const getColumnColor = () => {
    switch (status) {
      case "TO DO":
        return {
          bg: "bg-gradient-to-br from-gray-50 to-gray-100",
          badge: "bg-gray-500 text-white shadow-sm",
          icon: "bg-gray-400",
          addBtn: "text-gray-600 hover:bg-white/80 border-2 border-dashed border-gray-300 hover:border-gray-400",
        };
      case "IN PROGRESS":
        return {
          bg: "bg-gradient-to-br from-purple-50 to-pink-50",
          badge: "bg-purple-500 text-white shadow-sm",
          icon: "bg-purple-500",
          addBtn: "text-purple-600 hover:bg-white/80 border-2 border-dashed border-purple-300 hover:border-purple-400",
        };
      case "COMPLETE":
        return {
          bg: "bg-gradient-to-br from-green-50 to-emerald-50",
          badge: "bg-green-500 text-white shadow-sm",
          icon: "bg-green-500",
          addBtn: "text-green-600 hover:bg-white/80 border-2 border-dashed border-green-300 hover:border-green-400",
        };
      default:
        return {
          bg: "bg-gradient-to-br from-gray-50 to-gray-100",
          badge: "bg-gray-500 text-white shadow-sm",
          icon: "bg-gray-400",
          addBtn: "text-gray-600 hover:bg-white/80 border-2 border-dashed border-gray-300 hover:border-gray-400",
        };
    }
  };

  const colors = getColumnColor();

  return (
    <div className="flex flex-col max-h-[500px] md:max-h-[600px] lg:max-h-[calc(100vh-300px)] w-80 lg:w-auto flex-shrink-0 lg:flex-shrink">
      <div
         ref={drop as unknown as React.RefObject<HTMLDivElement>}
        className={`flex-1 rounded-2xl p-4 transition-all duration-200 ${colors.bg} ${
          isOver ? "ring-2 ring-offset-2 ring-blue-400 scale-[1.02]" : ""
        }`}
      >
        {/* Column Header - Mobile Optimized */}
        <div className="mb-4 flex-shrink-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1.5 rounded-lg text-xs md:text-xs uppercase font-semibold ${colors.badge}`}>
                {label}
              </span>
              <span className="text-gray-500 text-sm font-medium">{tasks.length}</span>
            </div>
          </div>
        </div>

        {/* Tasks - Scrollable Container */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 min-h-0 scrollbar-thin">
          <AnimatePresence>
            {/* Quick Add Form */}
            {isAddingTask && (
              <QuickAddForm
                status={status}
                onCancel={onCancelAdd}
                onCreate={onCreateTask}
              />
            )}

            {/* Task Cards */}
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                moveTask={moveTask}
                onRefresh={onRefresh}
                canEdit={canEdit}
                canDelete={canDelete}
                canChangeDates={canChangeDates}
                canDragDrop={canDragDrop}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Add Task Button - Mobile Optimized */}
        <div className="flex-shrink-0 mt-3">
          {!isAddingTask && canCreateTasks && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onAddTask(status)}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all active:scale-95 ${colors.addBtn}`}
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </motion.button>
          )}
          {/* ✅ HIỂN THỊ THÔNG BÁO NẾU KHÔNG CÓ QUYỀN TẠO TASK */}
          {!isAddingTask && !canCreateTasks && (
            <div className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm text-gray-400">
              <Lock className="w-4 h-4" />
              <span>Không có quyền tạo task</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Edit Modal Component
interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  onSave: () => void;
}

interface Comment {
  id: string;
  taskId: string;
  userId: string;
  commentText: string;
  dateCreated: string;
}

// List View Component
interface ListViewProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string, currentStatus: string | null) => void;
}

interface StatusGroupProps {
  status: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string, currentStatus: string | null) => void;
}

function StatusGroup({ status, tasks, onEdit, onDelete, onToggleComplete }: StatusGroupProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getStatusColor = () => {
    switch (status) {
      case "TO DO":
        return "text-gray-700";
      case "IN PROGRESS":
        return "text-purple-600";
      case "COMPLETE":
        return "text-green-600";
      default:
        return "text-gray-700";
    }
  };

  const getPriorityIcon = (priority: string | null) => {
    const color = priority === "HIGH" ? "text-red-500" : priority === "LOW" ? "text-blue-500" : "text-yellow-500";
    return <Flag className={`w-4 h-4 ${color}`} />;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  };

  return (
    <div className="mb-6">
      {/* Status Header */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex items-center gap-2 mb-3 hover:bg-gray-50 w-full px-2 py-1 rounded transition-colors"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
        <span className={`text-sm uppercase ${getStatusColor()}`}>
          {status}
        </span>
        <span className="text-xs text-gray-400">({tasks.length})</span>
      </button>

      {/* Tasks Table */}
      {!isCollapsed && (
        <div className="space-y-0.5">
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-[40px_1fr_120px_120px_100px_40px] gap-4 items-center px-3 py-2.5 hover:bg-gray-50 rounded-lg transition-colors group border-b border-gray-100"
            >
              {/* Checkbox */}
              <button
                onClick={() => onToggleComplete(task.id, task.status)}
                className="flex items-center justify-center"
              >
                {task.status === "COMPLETE" ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 hover:text-gray-500 transition-colors" />
                )}
              </button>

              {/* Task Name */}
              <button
                onClick={() => onEdit(task)}
                className="text-left text-sm text-gray-800 hover:text-blue-600 transition-colors truncate"
              >
                {task.name || "Untitled Task"}
              </button>

              {/* Assignee */}
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">
                    {task.creatorId ? task.creatorId[0].toUpperCase() : "U"}
                  </span>
                </div>
              </div>

              {/* Due Date */}
              <div className="text-sm text-gray-600">
                {formatDate(task.dueDate)}
              </div>

              {/* Priority */}
              <div className="flex items-center gap-2">
                {getPriorityIcon(task.priority)}
                <span className="text-xs text-gray-600 capitalize">
                  {task.priority?.toLowerCase() || "Medium"}
                </span>
              </div>

              {/* Actions */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onDelete(task.id)}
                  className="p-1.5 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function ListView({ tasks, onEdit, onDelete, onToggleComplete }: ListViewProps) {
  const statusColumns = ["TO DO", "IN PROGRESS", "COMPLETE"];

  const getTasksByStatus = (status: string) => {
    return tasks.filter((task) => task.status === status);
  };

  return (
    <div className="p-4 md:p-6">
      {/* Empty State */}
      {tasks.length === 0 ? (
        <MobileEmptyState message="Create your first task to get started!" />
      ) : (
        <div className="space-y-3">
          {/* Mobile-Optimized Status Groups */}
          {statusColumns.map((status) => (
            <MobileListGroup
              key={status}
              status={status}
              tasks={getTasksByStatus(status) as any} 
              onEdit={onEdit as any}
              onToggleComplete={onToggleComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// TaskModal removed - now using TaskDetailDrawer component

export function TaskView({ selectedView, currentTeam, taskDetailTaskId, setTaskDetailTaskId, onRefreshRequest, onBack }: TaskViewProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [currentList, setCurrentList] = useState<ListItem | null>(null);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [activeTab, setActiveTab] = useState("board");
  const [availableAssignees, setAvailableAssignees] = useState<Assignee[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    search: "",
    priorities: [],
    statuses: [],
    assignees: [],
    dueDateFilter: null,
  });
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [addingInColumn, setAddingInColumn] = useState<string | null>(null);
  const [shouldHighlight, setShouldHighlight] = useState(false);
  
  // ✅ LOAD PERMISSIONS
  const { permissions } = usePermissions(currentTeam?.teamId);
  
  // 🔥 EFFECT ĐỂ REFRESH TASKS KHI CHATBOT TẠO TASK THÀNH CÔNG
  useEffect(() => {
    if (onRefreshRequest) {
      // Refresh tasks nếu đang trong list view
      if (selectedView.startsWith("list-")) {
        const listId = selectedView.replace("list-", "");
        fetchTasks(listId);
      }
    }
  }, [onRefreshRequest]);
  
  // 🔥 EFFECT ĐỂ MỞ TASK DETAIL DRAWER KHI CHATBOT/NOTIFICATION GỌI
  useEffect(() => {
    if (taskDetailTaskId && tasks.length > 0) {
      const taskToOpen = tasks.find(t => t.id === taskDetailTaskId || (t as any).taskId === taskDetailTaskId);
      if (taskToOpen) {
        setEditingTask(taskToOpen);
        setIsModalOpen(true);
        setShouldHighlight(true); // ✨ ENABLE HIGHLIGHT
        setTaskDetailTaskId?.(null); // Clear sau khi mở
        
        // Reset highlight sau một khoảng ngắn
        setTimeout(() => setShouldHighlight(false), 100);
      }
    }
  }, [taskDetailTaskId, tasks]);

  // User info state
  const [userInfo, setUserInfo] = useState<{
    fullName: string;
    username: string;
    email: string;
  } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Fetch user info when component mounts
  useEffect(() => {
    fetchUserInfo();
  }, []);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      
      if (!userId) {
        console.error("No userId found in localStorage");
        return;
      }

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Users/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUserInfo({
          fullName: data.fullName || data.username || "User",
          username: data.username || "user",
          email: data.email || "user@example.com",
        });
        // Update localStorage
        localStorage.setItem("username", data.username);
        localStorage.setItem("email", data.email);
        if (data.fullName) {
          localStorage.setItem("fullName", data.fullName);
        }
      } else {
        console.error("Failed to fetch user info");
        // Fallback to localStorage
        setUserInfo({
          fullName: localStorage.getItem("fullName") || localStorage.getItem("username") || "User",
          username: localStorage.getItem("username") || "user",
          email: localStorage.getItem("email") || "user@example.com",
        });
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
      // Fallback to localStorage
      setUserInfo({
        fullName: localStorage.getItem("fullName") || localStorage.getItem("username") || "User",
        username: localStorage.getItem("username") || "user",
        email: localStorage.getItem("email") || "user@example.com",
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("userId");
    localStorage.removeItem("fullName");
    window.location.href = "/";
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  // Fetch Tasks và List info khi selectedView thay đổi
  useEffect(() => {
    if (selectedView.startsWith("list-")) {
      const listId = selectedView.replace("list-", ""); // Extract listId, not spaceId
      fetchTasks(listId);
      fetchListInfo(listId);
      setActiveTab("board"); // Đặt board view cho list
    } else if (selectedView === "assigned-to-me") {
      fetchAssignedTasks();
      setActiveTab("list"); // Đặt list view cho assigned-to-me
    } else {
      setTasks([]);
      setCurrentList(null);
    }
  }, [selectedView]);

  const fetchAssignedTasks = async () => {
    setIsLoadingTasks(true);
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      
      if (!userId) {
        console.error("No userId found");
        setTasks([]);
        return;
      }

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        // Fetch task details for each assigned task
        const taskDetailsPromises = data.map(async (item: any) => {
          try {
            const taskResponse = await fetch(
              `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${item.taskId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                  "ngrok-skip-browser-warning": "true",
                },
              }
            );

            if (taskResponse.ok) {
              const taskData = await taskResponse.json();
              
              // Fetch assignees for this task
              try {
                const assigneeResponse = await fetch(
                  `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/task/${item.taskId}/assignees`,
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                      "ngrok-skip-browser-warning": "true",
                    },
                  }
                );

                if (assigneeResponse.ok) {
                  const assigneeData = await assigneeResponse.json();
                  const mappedAssignees: Assignee[] = assigneeData.map((assigneeItem: any) => {
                    const userInfo = assigneeItem.user;
                    return {
                      userId: assigneeItem.userId,
                      username: userInfo?.email?.split('@')[0] || "Unknown",
                      email: userInfo?.email || "",
                      fullname: userInfo?.fullName || userInfo?.username || "Unknown",
                    };
                  });
                  return { ...taskData, assignees: mappedAssignees };
                }
              } catch (error) {
                console.error("Error fetching assignees for task:", item.taskId, error);
              }
              
              return { ...taskData, assignees: [] };
            } else {
              console.error("Failed to fetch task details for:", item.taskId);
              return null;
            }
          } catch (error) {
            console.error("Error fetching task details:", error);
            return null;
          }
        });

        // Wait for all task details to be fetched
        const taskDetails = await Promise.all(taskDetailsPromises);
        
        // Filter out null values (failed fetches)
        const validTasks = taskDetails.filter((task) => task !== null) as Task[];
        
        setTasks(validTasks);
        
        // Fetch assignees for all tasks to populate filter
        fetchAllAssignees(validTasks);
      } else {
        console.error("Failed to fetch assigned tasks");
        setTasks([]);
      }
    } catch (error) {
      console.error("Error fetching assigned tasks:", error);
      setTasks([]);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const fetchListInfo = async (listId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Lists/${listId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCurrentList(data);
      }
    } catch (error) {
      console.error("Error fetching list info:", error);
    }
  };

  const fetchTasks = async (listId: string) => {
    setIsLoadingTasks(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/by-list/${listId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data: Task[] = await response.json();
        
        // Fetch assignees for each task
        const tasksWithAssignees = await Promise.all(
          data.map(async (task) => {
            try {
              const assigneeResponse = await fetch(
                `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/task/${task.id}/assignees`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                  },
                }
              );

              if (assigneeResponse.ok) {
                const assigneeData = await assigneeResponse.json();
                const mappedAssignees: Assignee[] = assigneeData.map((item: any) => {
                  const userInfo = item.user;
                  return {
                    userId: item.userId,
                    username: userInfo?.email?.split('@')[0] || "Unknown",
                    email: userInfo?.email || "",
                    fullname: userInfo?.fullName || userInfo?.username || "Unknown",
                  };
                });
                return { ...task, assignees: mappedAssignees };
              }
            } catch (error) {
              console.error("Error fetching assignees for task:", task.id, error);
            }
            return { ...task, assignees: [] };
          })
        );
        
        setTasks(tasksWithAssignees);
        
        // Fetch assignees for all tasks to populate filter
        fetchAllAssignees(tasksWithAssignees);
      } else {
        console.error("Failed to fetch tasks");
        setTasks([]);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setTasks([]);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  // Fetch all assignees from all tasks for filter dropdown
  const fetchAllAssignees = async (taskList: Task[]) => {
    try {
      const token = localStorage.getItem("token");
      const assigneeMap = new Map<string, Assignee>();

      // Fetch assignees for each task
      const assigneePromises = taskList.map(async (task) => {
        try {
          const response = await fetch(
            `https://draconially-tintometric-stevie.ngrok-free.dev/api/TaskAssignees/task/${task.id}/assignees`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
              },
            }
          );

          if (response.ok) {
            const data = await response.json();
            data.forEach((item: any) => {
              const userInfo = item.user;
              const assignee: Assignee = {
                userId: item.userId,
                username: userInfo?.email?.split('@')[0] || "Unknown",
                email: userInfo?.email || "",
                fullname: userInfo?.fullName || userInfo?.username || "Unknown",
              };
              assigneeMap.set(assignee.userId, assignee);
            });
          }
        } catch (error) {
          console.error("Error fetching assignees for task:", task.id, error);
        }
      });

      await Promise.all(assigneePromises);
      setAvailableAssignees(Array.from(assigneeMap.values()));
    } catch (error) {
      console.error("Error fetching all assignees:", error);
    }
  };

  const handleAddTask = (status: string) => {
    setAddingInColumn(status);
  };

  const handleCancelAdd = () => {
    setAddingInColumn(null);
  };

  const handleCreateTask = async (name: string, status: string) => {
    if (!currentList) return;

    const listId = selectedView.replace("list-", "");
    
    try {
      const token = localStorage.getItem("token");
      
      const requestBody = {
        listId: listId,  // Sử dụng listId từ selectedView
        name,
        description: "",
        priority: "MEDIUM",
        status,
        dueDate: null,
        startDate: null,
      };
      
      console.log("Creating task with payload:", requestBody);
      
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (response.ok) {
        const newTask = await response.json();
        
        // ✅ THÊM TASK MỚI VÀO STATE NGAY LẬP TỨC
        setTasks((prevTasks) => [...prevTasks, newTask]);
        setAddingInColumn(null);
      } else {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        alert("Không thể tạo task. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error creating task:", error);
      alert("Đã xảy ra lỗi khi tạo task.");
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa task này?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${taskId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        // ✅ XÓA TASK KHỎI STATE NGAY LẬP TỨC
        setTasks((prevTasks) => prevTasks.filter((t) => t.id !== taskId));
      } else {
        alert("Không thể xóa task. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Đã xảy ra lỗi khi xóa task.");
    }
  };

  const handleMoveTask = async (taskId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("token");
      const task = tasks.find((t) => t.id === taskId);
      if (!task) {
        console.error("Task not found:", taskId);
        return;
      }

      console.log("Moving task:", taskId, "from", task.status, "to", newStatus);

      // Optimistic update
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus } : t
        )
      );

      // Sử dụng PATCH API để cập nhật chỉ status
      const requestBody = {
        status: newStatus,
      };

      console.log("Updating task status with payload:", requestBody);

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${taskId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (response.ok) {
        // ✅ KHÔNG CẦN FETCH LẠI - ĐÃ CÓ OPTIMISTIC UPDATE Ở DÒNG 1571-1575
      } else {
        const errorText = await response.text();
        console.error("Error updating task status:", response.status, errorText);
        
        // Rollback on error
        setTasks((prevTasks) =>
          prevTasks.map((t) =>
            t.id === taskId ? { ...t, status: task.status } : t
          )
        );
        alert(`Không thể cập nhật task. Lỗi: ${response.status}`);
      }
    } catch (error) {
      console.error("Error moving task:", error);
      
      // Rollback on error
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        setTasks((prevTasks) =>
          prevTasks.map((t) =>
            t.id === taskId ? { ...t, status: task.status } : t
          )
        );
      }
      
      alert("Đã xảy ra lỗi khi cập nhật task.");
      // ✅ KHÔNG CẦN FETCH LẠI - ROLLBACK ĐÃ XỬ LÝ
    }
  };

  const handleToggleComplete = async (taskId: string, currentStatus: string | null) => {
    const newStatus = currentStatus === "COMPLETE" ? "TO DO" : "COMPLETE";
    await handleMoveTask(taskId, newStatus);
  };

  // ✅ HELPER: Refresh single task by ID
  const refreshSingleTask = async (taskId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const updatedTask = await response.json();
        
        // Update task trong state
        setTasks((prevTasks) =>
          prevTasks.map((t) =>
            t.id === updatedTask.id ? updatedTask : t
          )
        );
      }
    } catch (error) {
      console.error("❌ Error fetching updated task:", error);
    }
  };

  const handleSaveTask = async () => {
    // ✅ FETCH TASK CỤ THỂ VÀ UPDATE STATE THAY VÌ FETCH TOÀN BỘ
    if (!editingTask) return;
    await refreshSingleTask(editingTask.id);
  };

  const handleRefreshTasks = (taskId: string) => {
    // ✅ REFRESH SINGLE TASK AFTER UPDATE
    refreshSingleTask(taskId);
  };

  const handleDateClick = (date: Date) => {
    // This function is passed to CalendarView but currently not used
    // Can be extended for custom date click behavior if needed
    console.log("Date clicked:", date);
  };

  const getViewTitle = () => {
    if (selectedView.startsWith("list-")) {
      return currentList?.name || "List";
    }

    const titles: { [key: string]: string } = {
      home: "Home",
      inbox: "Inbox",
      "assigned-comments": "Assigned Comments",
      "assigned-to-me": "Assigned to me",
      "today-overdue": "Today & Overdue",
      "personal-list": "Personal List",
      "all-tasks": currentTeam ? currentTeam.name : "Workspace",
    };

    return titles[selectedView] || "Dashboard";
  };

  // Apply filters to tasks
  useEffect(() => {
    let filtered = [...tasks];

    // Search filter
    if (filterOptions.search.trim()) {
      const searchLower = filterOptions.search.toLowerCase();
      filtered = filtered.filter(
        (task) =>
          task.name?.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower)
      );
    }

    // Priority filter
    if (filterOptions.priorities.length > 0) {
      filtered = filtered.filter(
        (task) =>
          task.priority && filterOptions.priorities.includes(task.priority.toUpperCase())
      );
    }

    // Status filter
    if (filterOptions.statuses.length > 0) {
      filtered = filtered.filter(
        (task) => task.status && filterOptions.statuses.includes(task.status)
      );
    }

    // Due Date filter
    if (filterOptions.dueDateFilter) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      filtered = filtered.filter((task) => {
        if (filterOptions.dueDateFilter === "noDate") {
          return !task.dueDate;
        }

        if (!task.dueDate) return false;

        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        if (filterOptions.dueDateFilter === "overdue") {
          return dueDate < today;
        }

        if (filterOptions.dueDateFilter === "today") {
          return dueDate.getTime() === today.getTime();
        }

        if (filterOptions.dueDateFilter === "thisWeek") {
          const weekFromNow = new Date(today);
          weekFromNow.setDate(weekFromNow.getDate() + 7);
          return dueDate >= today && dueDate <= weekFromNow;
        }

        return false;
      });
    }

    // Assignee filter (requires fetching task assignees)
    if (filterOptions.assignees.length > 0) {
      // This will be handled by fetching assignees for each task
      // For now, we'll keep all tasks and enhance later
      filtered = filtered.filter((task) =>
        task.assignees?.some((assignee) =>
          filterOptions.assignees.includes(assignee.userId)
        )
      );
    }

    setFilteredTasks(filtered);
  }, [tasks, filterOptions]);

  const handleFilterChange = (filters: FilterOptions) => {
    setFilterOptions(filters);
  };

  const handleRemoveFilter = (filterType: string, value?: string) => {
    setFilterOptions((prev) => {
      const newFilters = { ...prev };

      switch (filterType) {
        case "search":
          newFilters.search = "";
          break;
        case "priority":
          if (value) {
            newFilters.priorities = newFilters.priorities.filter((p) => p !== value);
          }
          break;
        case "status":
          if (value) {
            newFilters.statuses = newFilters.statuses.filter((s) => s !== value);
          }
          break;
        case "dueDate":
          newFilters.dueDateFilter = null;
          break;
        case "assignee":
          if (value) {
            newFilters.assignees = newFilters.assignees.filter((a) => a !== value);
          }
          break;
      }

      return newFilters;
    });
  };

  const getTasksByStatus = (status: string) => {
    return filteredTasks.filter((task) => task.status === status);
  };

  const statusColumns = [
    { id: "TO DO", label: "TO DO" },
    { id: "IN PROGRESS", label: "IN PROGRESS" },
    { id: "COMPLETE", label: "COMPLETE" },
  ];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex-1 flex flex-col bg-white">
        {/* Top Header */}
        <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks"
                className="pl-9 pr-4 py-2 bg-gray-50 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-blue-400 w-64 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <HelpCircle className="w-5 h-5 text-gray-600" />
            </button>
            <NotificationPanel userId={localStorage.getItem("userId") || ""} />
            <div className="relative" ref={userMenuRef}>
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors"
              >
                <div className="w-7 h-7 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">
                    {userInfo ? getInitials(userInfo.fullName) : "U"}
                  </span>
                </div>
              </button>
              
              {/* User Info Dropdown */}
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-50"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-lg">
                          {userInfo ? getInitials(userInfo.fullName) : "U"}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 truncate">
                          {userInfo ? userInfo.fullName : "User"}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {userInfo ? userInfo.email : "user@example.com"}
                        </p>
                      </div>
                    </div>
                    <div className="border-t border-gray-100 pt-2 mb-2">
                      <p className="text-xs text-gray-400">Logged in as {userInfo ? userInfo.username : "User"}</p>
                    </div>
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mobile-Optimized Header */}
        <MobileTaskHeader
          title={getViewTitle()}
          color={currentList?.color || "#EC4899"}
          onBack={onBack && selectedView.startsWith("list-") ? onBack : undefined}
          onAddTask={() => handleAddTask("TO DO")}
          taskCount={filteredTasks.length}
        />

        {/* Mobile-Optimized Tabs */}
        {selectedView !== "assigned-to-me" && (
          <MobileTabs activeTab={activeTab} onChange={setActiveTab} />
        )}

        {/* Toolbar - Mobile Optimized */}
        {(selectedView.startsWith("list-") || selectedView === "assigned-to-me") && (
          <div className="bg-white border-b border-gray-100 px-3 md:px-6 py-3 sticky top-[144px] md:top-[160px] z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1">
                <TaskFilter
                  onFilterChange={handleFilterChange}
                  availableAssignees={availableAssignees}
                />
              </div>
              <div className="text-xs md:text-sm text-gray-600 whitespace-nowrap">
                <span className="hidden sm:inline">
                  {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}
                  {filteredTasks.length !== tasks.length && (
                    <span className="text-gray-400"> (of {tasks.length})</span>
                  )}
                </span>
                <span className="sm:hidden font-medium">
                  {filteredTasks.length}/{tasks.length}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Filter Badges */}
        <FilterBadges filters={filterOptions} onRemoveFilter={handleRemoveFilter} />

        {/* Main Content - Mobile Optimized */}
        <div className="flex-1 bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 overflow-auto">
          {selectedView.startsWith("list-") || selectedView === "assigned-to-me" ? (
            isLoadingTasks ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-gradient-to-r from-blue-600 to-purple-600 border-t-transparent rounded-full mx-auto mb-4"
                  ></motion.div>
                  <p className="text-gray-600 text-sm">Loading tasks...</p>
                </div>
              </div>
            ) : activeTab === "list" ? (
              <ListView
                tasks={filteredTasks}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onToggleComplete={handleToggleComplete}
              />
            ) : activeTab === "board" ? (
              <div className="h-full overflow-hidden p-4 md:p-6">
                {/* Responsive Board: Desktop 3-col grid, Mobile horizontal scroll */}
                <div className="overflow-x-auto lg:overflow-x-hidden h-full">
                  <div className="inline-flex lg:grid lg:grid-cols-3 gap-4 min-w-full lg:min-w-0 h-full">
                    {statusColumns.map((column) => (
                      <Column
                        key={column.id}
                        status={column.id}
                        label={column.label}
                        tasks={getTasksByStatus(column.id)}
                        isAddingTask={addingInColumn === column.id}
                        onAddTask={handleAddTask}
                        onCancelAdd={handleCancelAdd}
                        onCreateTask={handleCreateTask}
                        onEdit={handleEditTask}
                        onDelete={handleDeleteTask}
                        moveTask={handleMoveTask}
                        onRefresh={handleRefreshTasks}
                        canEdit={permissions.canEdit}
                        canDelete={permissions.canDelete}
                        canChangeDates={permissions.canChangeDates}
                        canDragDrop={permissions.canDragDrop}
                        canCreateTasks={permissions.canCreateTasks}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : activeTab === "calendar" ? (
              <CalendarView
                tasks={filteredTasks}
                onTaskClick={handleEditTask}
                onDateClick={handleDateClick}
                listId={selectedView.replace("list-", "")}
                onCreateTask={() => {
                  // Refresh tasks after creating
                  if (selectedView.startsWith("list-")) {
                    const listId = selectedView.replace("list-", "");
                    fetchTasks(listId);
                  }
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-gray-600 text-sm">
                    {activeTab === "chat" && "Chat view đang phát triển..."}
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-600 text-sm">
                  Chọn một Space từ Sidebar để xem tasks
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Edit Task Drawer */}
        <AnimatePresence>
          {isModalOpen && editingTask && (
            <TaskDetailDrawer
              isOpen={isModalOpen}
              onClose={() => {
                setIsModalOpen(false);
                setEditingTask(null);
                setShouldHighlight(false); // 🔥 RESET HIGHLIGHT
              }}
              task={editingTask}
              onSave={handleSaveTask}
              teamId={currentTeam?.teamId}
              shouldHighlight={shouldHighlight} // ✨ PASS HIGHLIGHT FLAG
            />
          )}
        </AnimatePresence>
      </div>

      {/* Notification Tester - For Development/Testing */}
      <NotificationTester userId={localStorage.getItem("userId") || ""} />
    </DndProvider>
  );
}