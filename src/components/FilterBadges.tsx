import { motion, AnimatePresence } from "motion/react";
import { X, Flag, CheckCircle2, Calendar, User } from "lucide-react";
import { FilterOptions } from "./TaskFilter";

interface FilterBadgesProps {
  filters: FilterOptions;
  onRemoveFilter: (filterType: string, value?: string) => void;
}

export function FilterBadges({ filters, onRemoveFilter }: FilterBadgesProps) {
  const badges: Array<{
    type: string;
    label: string;
    value?: string;
    color: string;
    icon: React.ReactNode;
  }> = [];

  // Search badge
  if (filters.search.trim()) {
    badges.push({
      type: "search",
      label: `"${filters.search}"`,
      color: "bg-gray-100 text-gray-700",
      icon: null,
    });
  }

  // Priority badges
  filters.priorities.forEach((priority) => {
    let emoji = "🔵";
    let color = "bg-blue-100 text-blue-700";
    
    if (priority === "HIGH" || priority === "URGENT") {
      emoji = "🔴";
      color = "bg-red-100 text-red-700";
    } else if (priority === "MEDIUM" || priority === "NORMAL") {
      emoji = "🟡";
      color = "bg-yellow-100 text-yellow-700";
    }

    badges.push({
      type: "priority",
      label: `${emoji} ${priority}`,
      value: priority,
      color,
      icon: <Flag className="w-3 h-3" />,
    });
  });

  // Status badges
  filters.statuses.forEach((status) => {
    let emoji = "📝";
    let color = "bg-gray-100 text-gray-700";
    
    if (status === "IN PROGRESS") {
      emoji = "⚡";
      color = "bg-purple-100 text-purple-700";
    } else if (status === "COMPLETE") {
      emoji = "✅";
      color = "bg-green-100 text-green-700";
    }

    badges.push({
      type: "status",
      label: `${emoji} ${status}`,
      value: status,
      color,
      icon: <CheckCircle2 className="w-3 h-3" />,
    });
  });

  // Due Date badge
  if (filters.dueDateFilter) {
    const dueDateLabels: Record<string, { label: string; emoji: string }> = {
      overdue: { label: "Overdue", emoji: "🔴" },
      today: { label: "Today", emoji: "🟡" },
      thisWeek: { label: "This Week", emoji: "🟢" },
      noDate: { label: "No Date", emoji: "⚪" },
    };

    const dueDateInfo = dueDateLabels[filters.dueDateFilter];
    if (dueDateInfo) {
      badges.push({
        type: "dueDate",
        label: `${dueDateInfo.emoji} ${dueDateInfo.label}`,
        color: "bg-blue-100 text-blue-700",
        icon: <Calendar className="w-3 h-3" />,
      });
    }
  }

  // Assignee badges
  filters.assignees.forEach((assigneeId) => {
    badges.push({
      type: "assignee",
      label: `Assignee`,
      value: assigneeId,
      color: "bg-purple-100 text-purple-700",
      icon: <User className="w-3 h-3" />,
    });
  });

  if (badges.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-50/50 to-pink-50/50 border-b border-gray-100">
      <span className="text-xs text-gray-600">Active filters:</span>
      <AnimatePresence>
        {badges.map((badge, index) => (
          <motion.div
            key={`${badge.type}-${badge.value || index}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs ${badge.color}`}
          >
            {badge.icon}
            <span>{badge.label}</span>
            <button
              onClick={() => onRemoveFilter(badge.type, badge.value)}
              className="hover:bg-black/10 rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
