import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Filter,
  X,
  Search,
  Calendar,
  Flag,
  CheckCircle2,
  User,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

interface TaskFilterProps {
  onFilterChange: (filters: FilterOptions) => void;
  availableAssignees?: Assignee[];
}

export interface FilterOptions {
  search: string;
  priorities: string[];
  statuses: string[];
  assignees: string[];
  dueDateFilter: string | null;
}

interface Assignee {
  userId: string;
  username: string;
  email: string;
  fullname: string;
}

export function TaskFilter({ onFilterChange, availableAssignees = [] }: TaskFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    search: "",
    priorities: [],
    statuses: [],
    assignees: [],
    dueDateFilter: null,
  });

  const [expandedSections, setExpandedSections] = useState({
    priority: true,
    status: true,
    assignee: true,
    dueDate: true,
  });

  const filterRef = useRef<HTMLDivElement>(null);

  // Close filter panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Notify parent when filters change
  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const togglePriority = (priority: string) => {
    setFilters((prev) => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter((p) => p !== priority)
        : [...prev.priorities, priority],
    }));
  };

  const toggleStatus = (status: string) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  const toggleAssignee = (userId: string) => {
    setFilters((prev) => ({
      ...prev,
      assignees: prev.assignees.includes(userId)
        ? prev.assignees.filter((a) => a !== userId)
        : [...prev.assignees, userId],
    }));
  };

  const setDueDateFilter = (filter: string | null) => {
    setFilters((prev) => ({
      ...prev,
      dueDateFilter: filter,
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      priorities: [],
      statuses: [],
      assignees: [],
      dueDateFilter: null,
    });
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.search) count++;
    count += filters.priorities.length;
    count += filters.statuses.length;
    count += filters.assignees.length;
    if (filters.dueDateFilter) count++;
    return count;
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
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
      "bg-blue-400",
      "bg-purple-400",
      "bg-pink-400",
      "bg-green-400",
      "bg-yellow-400",
      "bg-red-400",
      "bg-indigo-400",
      "bg-teal-400",
    ];
    const index = userId.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className="relative" ref={filterRef}>
      {/* Filter Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
      >
        <Filter className="w-4 h-4 text-gray-600" />
        <span className="text-sm text-gray-700">Filters</span>
        {activeFilterCount > 0 && (
          <span className="ml-1 px-2 py-0.5 bg-gradient-to-r from-purple-400 to-pink-400 text-white text-xs rounded-full">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Filter Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-gray-800">Filter Tasks</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/50 rounded transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* Filter Content */}
            <div className="max-h-[500px] overflow-y-auto">
              {/* Search */}
              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, search: e.target.value }))
                    }
                    placeholder="Search tasks..."
                    className="w-full pl-10 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Priority Filter */}
              <div className="border-b border-gray-100">
                <button
                  onClick={() => toggleSection("priority")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-red-500" />
                    <span className="text-sm text-gray-700">Priority</span>
                    {filters.priorities.length > 0 && (
                      <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">
                        {filters.priorities.length}
                      </span>
                    )}
                  </div>
                  {expandedSections.priority ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                {expandedSections.priority && (
                  <div className="px-4 pb-3 space-y-2">
                    {["HIGH", "URGENT", "MEDIUM", "NORMAL", "LOW"].map((priority) => (
                      <label
                        key={priority}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={filters.priorities.includes(priority)}
                          onChange={() => togglePriority(priority)}
                          className="w-4 h-4 rounded border-gray-300 text-purple-500 focus:ring-2 focus:ring-purple-400"
                        />
                        <span
                          className={`flex-1 text-sm ${
                            filters.priorities.includes(priority)
                              ? "text-gray-800"
                              : "text-gray-600"
                          } group-hover:text-gray-800 transition-colors`}
                        >
                          {priority === "HIGH" || priority === "URGENT"
                            ? "🔴 High/Urgent"
                            : priority === "MEDIUM" || priority === "NORMAL"
                            ? "🟡 Medium/Normal"
                            : "🔵 Low"}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Filter */}
              <div className="border-b border-gray-100">
                <button
                  onClick={() => toggleSection("status")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-700">Status</span>
                    {filters.statuses.length > 0 && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-600 text-xs rounded-full">
                        {filters.statuses.length}
                      </span>
                    )}
                  </div>
                  {expandedSections.status ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                {expandedSections.status && (
                  <div className="px-4 pb-3 space-y-2">
                    {["TO DO", "IN PROGRESS", "COMPLETE"].map((status) => (
                      <label
                        key={status}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={filters.statuses.includes(status)}
                          onChange={() => toggleStatus(status)}
                          className="w-4 h-4 rounded border-gray-300 text-purple-500 focus:ring-2 focus:ring-purple-400"
                        />
                        <span
                          className={`flex-1 text-sm ${
                            filters.statuses.includes(status)
                              ? "text-gray-800"
                              : "text-gray-600"
                          } group-hover:text-gray-800 transition-colors`}
                        >
                          {status === "TO DO"
                            ? "📝 To Do"
                            : status === "IN PROGRESS"
                            ? "⚡ In Progress"
                            : "✅ Complete"}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Due Date Filter */}
              <div className="border-b border-gray-100">
                <button
                  onClick={() => toggleSection("dueDate")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-700">Due Date</span>
                    {filters.dueDateFilter && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-full">
                        1
                      </span>
                    )}
                  </div>
                  {expandedSections.dueDate ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                {expandedSections.dueDate && (
                  <div className="px-4 pb-3 space-y-2">
                    {[
                      { value: "overdue", label: "🔴 Overdue" },
                      { value: "today", label: "🟡 Today" },
                      { value: "thisWeek", label: "🟢 This Week" },
                      { value: "noDate", label: "⚪ No Date" },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <input
                          type="radio"
                          name="dueDate"
                          checked={filters.dueDateFilter === option.value}
                          onChange={() => setDueDateFilter(option.value)}
                          className="w-4 h-4 border-gray-300 text-purple-500 focus:ring-2 focus:ring-purple-400"
                        />
                        <span
                          className={`flex-1 text-sm ${
                            filters.dueDateFilter === option.value
                              ? "text-gray-800"
                              : "text-gray-600"
                          } group-hover:text-gray-800 transition-colors`}
                        >
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Assignee Filter */}
              {availableAssignees.length > 0 && (
                <div className="border-b border-gray-100">
                  <button
                    onClick={() => toggleSection("assignee")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-purple-500" />
                      <span className="text-sm text-gray-700">Assignee</span>
                      {filters.assignees.length > 0 && (
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-600 text-xs rounded-full">
                          {filters.assignees.length}
                        </span>
                      )}
                    </div>
                    {expandedSections.assignee ? (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                  {expandedSections.assignee && (
                    <div className="px-4 pb-3 space-y-2 max-h-48 overflow-y-auto">
                      {availableAssignees.map((assignee) => (
                        <label
                          key={assignee.userId}
                          className="flex items-center gap-2 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={filters.assignees.includes(assignee.userId)}
                            onChange={() => toggleAssignee(assignee.userId)}
                            className="w-4 h-4 rounded border-gray-300 text-purple-500 focus:ring-2 focus:ring-purple-400"
                          />
                          <div
                            className={`w-6 h-6 rounded-full ${getColorForUser(
                              assignee.userId
                            )} flex items-center justify-center flex-shrink-0`}
                          >
                            <span className="text-white text-xs">
                              {getInitials(assignee.fullname || assignee.username)}
                            </span>
                          </div>
                          <span
                            className={`flex-1 text-sm truncate ${
                              filters.assignees.includes(assignee.userId)
                                ? "text-gray-800"
                                : "text-gray-600"
                            } group-hover:text-gray-800 transition-colors`}
                            title={assignee.fullname || assignee.username}
                          >
                            {assignee.fullname || assignee.username}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {activeFilterCount > 0 && (
              <div className="p-4 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={clearFilters}
                  className="w-full py-2 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg text-sm transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
