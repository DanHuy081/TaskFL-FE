import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";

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

interface CalendarViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onDateClick?: (date: Date) => void;
  onCreateTask?: (dueDate: string) => void;
  listId?: string;
}

interface CalendarTask {
  id: string;
  taskId: string;
  name: string;
  dueDate: string;
  priority: string | null;
  status: string | null;
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function CalendarView({ tasks, onTaskClick, onDateClick, onCreateTask, listId }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarTasks, setCalendarTasks] = useState<CalendarTask[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [activeInputDate, setActiveInputDate] = useState<string | null>(null);
  const [newTaskName, setNewTaskName] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Fetch calendar tasks from API
  useEffect(() => {
    fetchCalendarTasks();
  }, [currentDate]);

  const fetchCalendarTasks = async () => {
    try {
      setIsLoadingCalendar(true);
      const token = localStorage.getItem("token");
      
      // Calculate date range for the current month view
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      // Adjust to include days from previous/next month shown in calendar
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - firstDay.getDay());
      
      const endDate = new Date(lastDay);
      endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      console.log("📅 Fetching calendar with date range:", startDateStr, "to", endDateStr);

      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/calendar/my?startDate=${startDateStr}&endDate=${endDateStr}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      console.log("📅 Calendar API Response Status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("📅 Calendar API Response:", data);
        console.log("📅 Total tasks returned:", data.length);
        if (data.length > 0) {
          console.log("📅 Sample task dueDate:", data[0]?.dueDate);
          console.log("📅 Sample task full:", data[0]);
        }
        setCalendarTasks(data);
      } else {
        const errorText = await response.text();
        console.error("Failed to fetch calendar tasks:", errorText);
        setCalendarTasks([]);
      }
    } catch (error) {
      console.error("Error fetching calendar tasks:", error);
      setCalendarTasks([]);
    } finally {
      setIsLoadingCalendar(false);
    }
  };

  // Get first day of month and number of days
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Generate calendar days
  const calendarDays: (Date | null)[] = [];
  
  // Previous month days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    calendarDays.push(new Date(year, month - 1, daysInPrevMonth - i));
  }
  
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(year, month, i));
  }
  
  // Next month days
  const remainingDays = 42 - calendarDays.length; // 6 rows * 7 days
  for (let i = 1; i <= remainingDays; i++) {
    calendarDays.push(new Date(year, month + 1, i));
  }

  // Get tasks for a specific date
  const getTasksForDate = (date: Date): CalendarTask[] => {
    const dateStr = date.toISOString().split('T')[0];
    return calendarTasks.filter(task => {
      if (!task.dueDate) return false;
      // Extract date part directly without parsing to avoid timezone shift
      const taskDateStr = task.dueDate.split('T')[0];
      return taskDateStr === dateStr;
    });
  };

  // Check if date is today
  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Check if date is in current month
  const isCurrentMonth = (date: Date): boolean => {
    return date.getMonth() === month;
  };

  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Get priority color
  const getPriorityColor = (priority: string | null): string => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-700 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "normal":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "low":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // Handle task click from calendar
  const handleCalendarTaskClick = (calendarTask: CalendarTask) => {
    // Find full task from tasks array
    const fullTask = tasks.find(t => t.id === calendarTask.taskId);
    if (fullTask) {
      onTaskClick(fullTask);
    }
  };

  // Handle date click to show add task modal
  const handleDateClick = (date: Date) => {
    setActiveInputDate(date.toISOString().split('T')[0]);
    setNewTaskName("");
    // Focus will happen when modal renders
  };

  // Focus input when modal opens
  useEffect(() => {
    if (activeInputDate && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [activeInputDate]);

  // Handle create task
  const handleCreateTask = async () => {
    if (!activeInputDate || !newTaskName.trim() || !listId) return;
    setIsCreatingTask(true);
    
    // Create optimistic task immediately
    const tempId = `temp-${Date.now()}`;
    const optimisticTask: CalendarTask = {
      id: tempId,
      taskId: tempId,
      name: newTaskName.trim(),
      dueDate: activeInputDate,
      priority: "MEDIUM",
      status: "TO DO",
    };
    
    // Add to UI immediately
    setCalendarTasks(prev => [...prev, optimisticTask]);
    setActiveInputDate(null);
    setNewTaskName("");
    
    try {
      const token = localStorage.getItem("token");
      
      // Add time to prevent timezone shift: use noon time
      const dueDateWithTime = `${activeInputDate}T12:00:00`;
      
      const requestBody = {
        listId: listId,
        name: newTaskName.trim(),
        description: "",
        priority: "MEDIUM",
        status: "TO DO",
        dueDate: dueDateWithTime,
        startDate: null,
      };

      console.log("Creating task from calendar:", requestBody);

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
        console.log("Task created successfully from calendar:", newTask);
        
        // Replace optimistic task with real task
        setCalendarTasks(prev => {
          const filtered = prev.filter(t => t.id !== tempId);
          const realTask: CalendarTask = {
            id: newTask.id,
            taskId: newTask.id,
            name: newTask.name,
            dueDate: activeInputDate, // Keep original date
            priority: newTask.priority || "MEDIUM",
            status: newTask.status || "TO DO",
          };
          return [...filtered, realTask];
        });
        
        // Refresh calendar in background
        setTimeout(() => fetchCalendarTasks(), 1000);
        
        // Notify parent to refresh
        if (onCreateTask) {
          onCreateTask(activeInputDate);
        }
      } else {
        const errorText = await response.text();
        console.error("Failed to create task:", errorText);
        // Remove optimistic task on error
        setCalendarTasks(prev => prev.filter(t => t.id !== tempId));
        alert("Không thể tạo task. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Error creating task:", error);
      // Remove optimistic task on error
      setCalendarTasks(prev => prev.filter(t => t.id !== tempId));
      alert("Đã xảy ra lỗi khi tạo task.");
    } finally {
      setIsCreatingTask(false);
    }
  };

  // Handle key down in input
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newTaskName.trim()) {
      handleCreateTask();
    } else if (e.key === "Escape") {
      setActiveInputDate(null);
    }
  };

  // Format date for display
  const formatDate = (date: Date): string => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Calendar Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-lg text-gray-900">
              {MONTHS[month]} {year}
            </h2>
            <button
              onClick={goToToday}
              className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              Today
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={goToNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto">
        {isLoadingCalendar ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"
              ></motion.div>
              <p className="text-gray-600 text-sm">Đang tải lịch...</p>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col">
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
              {DAYS_OF_WEEK.map((day) => (
                <div
                  key={day}
                  className="px-4 py-3 text-center text-xs text-gray-600 border-r border-gray-200 last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="flex-1 grid grid-cols-7" style={{ gridTemplateRows: `repeat(6, minmax(0, 1fr))` }}>
              {calendarDays.map((date, index) => {
                if (!date) return null;
                
                const dayTasks = getTasksForDate(date);
                const isTodayDate = isToday(date);
                const isInCurrentMonth = isCurrentMonth(date);
                const dateStr = date.toISOString().split('T')[0];
                const isHovered = hoveredDate === dateStr;

                return (
                  <div
                    key={index}
                    className={`border-r border-b border-gray-200 last:border-r-0 p-2 overflow-hidden relative ${
                      !isInCurrentMonth ? "bg-gray-50" : "bg-white"
                    } hover:bg-blue-50 transition-colors group`}
                    onMouseEnter={() => setHoveredDate(dateStr)}
                    onMouseLeave={() => setHoveredDate(null)}
                  >
                    <div className="flex flex-col h-full">
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`text-sm ${
                            isTodayDate
                              ? "bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center"
                              : isInCurrentMonth
                              ? "text-gray-900"
                              : "text-gray-400"
                          }`}
                        >
                          {date.getDate()}
                        </span>
                        {dayTasks.length > 0 && (
                          <span className="text-xs text-gray-500">
                            {dayTasks.length}
                          </span>
                        )}
                      </div>

                      {/* Add Task Button - Shows on Hover */}
                      <AnimatePresence>
                        {isHovered && isInCurrentMonth && (
                          <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.15 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDateClick(date);
                            }}
                            className="flex items-center justify-center gap-1 px-2 py-1 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700 transition-colors mb-2 shadow-sm"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Task</span>
                          </motion.button>
                        )}
                      </AnimatePresence>

                      <div className="flex-1 space-y-1 overflow-auto">
                        {/* Inline Quick Add Task Input */}
                        {activeInputDate === dateStr && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-50 border border-gray-300 rounded-lg p-2 mb-2"
                          >
                            <input
                              ref={inputRef}
                              type="text"
                              value={newTaskName}
                              onChange={(e) => setNewTaskName(e.target.value)}
                              onKeyDown={handleKeyDown}
                              onBlur={() => {
                                if (!newTaskName.trim()) {
                                  setActiveInputDate(null);
                                }
                              }}
                              placeholder="Task Name or type '/' for commands"
                              className="w-full px-2 py-1 text-xs border-none outline-none bg-transparent"
                            />
                            <div className="flex items-center justify-between mt-2">
                              <button
                                onClick={handleCreateTask}
                                disabled={isCreatingTask || !newTaskName.trim()}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors disabled:opacity-50"
                              >
                                {isCreatingTask ? "..." : "Save"}
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {dayTasks.slice(0, 3).map((task) => (
                          <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCalendarTaskClick(task);
                            }}
                            className="px-2 py-1.5 rounded bg-gray-200 text-gray-800 text-xs cursor-pointer hover:bg-gray-300 transition-colors"
                          >
                            {task.name}
                          </motion.div>
                        ))}
                        {dayTasks.length > 3 && (
                          <div className="text-xs text-gray-500 px-2">
                            +{dayTasks.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}