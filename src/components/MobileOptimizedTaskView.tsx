import { motion } from "motion/react";
import {
  ArrowLeft,
  Plus,
  Calendar,
  User,
  Flag,
  CheckCircle2,
  Circle,
  MoreVertical,
  Clock,
  MessageSquare,
  Paperclip,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

interface Task {
  id: string;
  name: string;
  description?: string;
  status: string;
  priority?: string;
  dueDate?: string;
  assignees?: Array<{ userId: string; name: string; avatar?: string }>;
  commentsCount?: number;
  attachmentsCount?: number;
}

interface MobileTaskHeaderProps {
  title: string;
  color?: string;
  onBack?: () => void;
  onAddTask: () => void;
  taskCount: number;
}

export function MobileTaskHeader({
  title,
  color = "#EC4899",
  onBack,
  onAddTask,
  taskCount,
}: MobileTaskHeaderProps) {
  return (
    <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 sticky top-0 z-10">
      {/* Main Header */}
      <div className="px-4 py-3 md:px-6 md:py-4">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2.5 hover:bg-white/80 rounded-xl transition-all active:scale-95 flex-shrink-0 shadow-sm"
              >
                <ArrowLeft className="w-5 h-5 text-gray-700" />
              </button>
            )}

            <div
              className="w-10 h-10 rounded-xl shadow-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: color }}
            >
              <span className="text-white text-lg">📋</span>
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-base md:text-lg text-gray-900 truncate">
                {title}
              </h1>
              <p className="text-xs md:text-sm text-gray-600">
                {taskCount} {taskCount === 1 ? "task" : "tasks"}
              </p>
            </div>
          </div>

          {/* Right: Add Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onAddTask}
            className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all flex-shrink-0"
          >
            <Plus className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

interface MobileTabsProps {
  activeTab: string;
  onChange: (tab: string) => void;
}

export function MobileTabs({ activeTab, onChange }: MobileTabsProps) {
  const tabs = [
    { id: "list", label: "List", icon: "📝" },
    { id: "board", label: "Board", icon: "📊" },
    { id: "calendar", label: "Calendar", icon: "📅" },
  ];

  return (
    <div className="bg-white border-b border-gray-200 sticky top-[72px] md:top-[80px] z-10">
      <div className="px-3 md:px-6 py-2 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95"
              }`}
            >
              <span className="text-base">{tab.icon}</span>
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface MobileTaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onToggleComplete: (taskId: string, status: string) => void;
}

export function MobileTaskCard({
  task,
  onEdit,
  onToggleComplete,
}: MobileTaskCardProps) {
  const getPriorityColor = () => {
    switch (task.priority) {
      case "HIGH":
        return "bg-gradient-to-r from-red-500 to-pink-500";
      case "MEDIUM":
        return "bg-gradient-to-r from-yellow-500 to-orange-500";
      case "LOW":
        return "bg-gradient-to-r from-green-500 to-emerald-500";
      default:
        return "bg-gray-300";
    }
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
  const isComplete = task.status === "COMPLETE";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onEdit(task)}
      className="bg-white rounded-2xl p-4 shadow-md hover:shadow-xl transition-all border border-gray-100 active:scale-[0.98]"
    >
      {/* Top Row: Checkbox + Priority */}
      <div className="flex items-start justify-between mb-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(task.id, task.status);
          }}
          className="p-0.5 active:scale-90 transition-transform flex-shrink-0"
        >
          {isComplete ? (
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          ) : (
            <Circle className="w-6 h-6 text-gray-300 hover:text-blue-500" />
          )}
        </button>

        {task.priority && (
          <div
            className={`px-3 py-1 rounded-full text-white text-xs font-medium shadow-md ${getPriorityColor()}`}
          >
            {task.priority}
          </div>
        )}
      </div>

      {/* Task Name */}
      <h3
        className={`text-base font-medium mb-2 ${
          isComplete ? "line-through text-gray-400" : "text-gray-900"
        }`}
      >
        {task.name || "Untitled Task"}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Meta Row */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Left: Due Date */}
        {task.dueDate && (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${
              isOverdue
                ? "bg-red-50 text-red-600"
                : "bg-blue-50 text-blue-600"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">
              {new Date(task.dueDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        )}

        {/* Right: Icons */}
        <div className="flex items-center gap-2 ml-auto">
          {task.commentsCount && task.commentsCount > 0 && (
            <div className="flex items-center gap-1 text-gray-500">
              <MessageSquare className="w-4 h-4" />
              <span className="text-xs">{task.commentsCount}</span>
            </div>
          )}

          {task.attachmentsCount && task.attachmentsCount > 0 && (
            <div className="flex items-center gap-1 text-gray-500">
              <Paperclip className="w-4 h-4" />
              <span className="text-xs">{task.attachmentsCount}</span>
            </div>
          )}
        </div>
      </div>

      {/* Assignees */}
      {task.assignees && task.assignees.length > 0 && (
        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100">
          <div className="flex -space-x-2">
            {task.assignees.slice(0, 3).map((assignee, index) => (
              <div
                key={index}
                className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-medium ring-2 ring-white"
              >
                {assignee?.name?.charAt(0)?.toUpperCase() || "?"}
              </div>
            ))}
            {task.assignees.length > 3 && (
              <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-medium ring-2 ring-white">
                +{task.assignees.length - 3}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

interface MobileBoardColumnProps {
  title: string;
  status: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onToggleComplete: (taskId: string, status: string) => void;
  onAddTask: () => void;
}

export function MobileBoardColumn({
  title,
  status,
  tasks,
  onEdit,
  onToggleComplete,
  onAddTask,
}: MobileBoardColumnProps) {
  const getColumnStyle = () => {
    switch (status) {
      case "TO DO":
        return {
          bg: "bg-gradient-to-br from-gray-50 to-gray-100",
          badge: "bg-gray-500",
          dot: "bg-gray-500",
        };
      case "IN PROGRESS":
        return {
          bg: "bg-gradient-to-br from-purple-50 to-pink-50",
          badge: "bg-purple-500",
          dot: "bg-purple-500",
        };
      case "COMPLETE":
        return {
          bg: "bg-gradient-to-br from-green-50 to-emerald-50",
          badge: "bg-green-500",
          dot: "bg-green-500",
        };
      default:
        return {
          bg: "bg-gray-50",
          badge: "bg-gray-500",
          dot: "bg-gray-500",
        };
    }
  };

  const style = getColumnStyle();

  return (
    <div className="flex flex-col h-full w-80 md:w-96 flex-shrink-0">
      {/* Column Header */}
      <div className={`${style.bg} rounded-2xl p-4 mb-3 shadow-sm`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${style.dot} shadow-md`} />
            <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
            <span
              className={`px-2.5 py-0.5 ${style.badge} text-white rounded-full text-xs font-medium shadow-sm`}
            >
              {tasks.length}
            </span>
          </div>
          <button
            onClick={onAddTask}
            className="p-1.5 hover:bg-white/80 rounded-lg transition-all active:scale-90"
          >
            <Plus className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Tasks List - Scrollable */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-hide">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <span className="text-2xl">📭</span>
            </div>
            <p className="text-sm text-gray-500 text-center">No tasks yet</p>
          </div>
        ) : (
          tasks.map((task) => (
            <MobileTaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onToggleComplete={onToggleComplete}
            />
          ))
        )}
      </div>

      {/* Add Task Button */}
      <button
        onClick={onAddTask}
        className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all active:scale-95"
      >
        <Plus className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-600 font-medium">Add Task</span>
      </button>
    </div>
  );
}

interface MobileListGroupProps {
  status: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onToggleComplete: (taskId: string, status: string) => void;
}

export function MobileListGroup({
  status,
  tasks,
  onEdit,
  onToggleComplete,
}: MobileListGroupProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getStatusStyle = () => {
    switch (status) {
      case "TO DO":
        return {
          badge: "bg-gray-500",
          text: "text-gray-700",
        };
      case "IN PROGRESS":
        return {
          badge: "bg-purple-500",
          text: "text-purple-700",
        };
      case "COMPLETE":
        return {
          badge: "bg-green-500",
          text: "text-green-700",
        };
      default:
        return {
          badge: "bg-gray-500",
          text: "text-gray-700",
        };
    }
  };

  const style = getStatusStyle();

  return (
    <div className="mb-6">
      {/* Group Header */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex items-center justify-between w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl mb-3 hover:shadow-md transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-3">
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
          <h3 className={`text-sm font-semibold ${style.text}`}>{status}</h3>
          <span
            className={`px-2.5 py-1 ${style.badge} text-white rounded-full text-xs font-medium shadow-sm`}
          >
            {tasks.length}
          </span>
        </div>
      </button>

      {/* Tasks */}
      {!isCollapsed && (
        <div className="space-y-3">
          {tasks.map((task) => (
            <MobileTaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onToggleComplete={onToggleComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Export utility component for empty state
export function MobileEmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
        <span className="text-4xl">📝</span>
      </div>
      <h3 className="text-base font-medium text-gray-900 mb-2">No tasks yet</h3>
      <p className="text-sm text-gray-600 text-center max-w-sm">{message}</p>
    </div>
  );
}