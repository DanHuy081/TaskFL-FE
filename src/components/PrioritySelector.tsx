import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Flag, ChevronDown, X } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface PrioritySelectorProps {
  taskId: string;
  currentPriority: string | null;
  onPriorityChange: (priority: string | null) => void;
}

const PRIORITIES = [
  {
    value: "Urgent",
    label: "Urgent",
    icon: "🚩",
    color: "red",
    bgColor: "bg-red-50",
    textColor: "text-red-600",
    hoverBg: "hover:bg-red-100",
    borderColor: "border-red-200",
  },
  {
    value: "High",
    label: "High",
    icon: "🟡",
    color: "orange",
    bgColor: "bg-orange-50",
    textColor: "text-orange-600",
    hoverBg: "hover:bg-orange-100",
    borderColor: "border-orange-200",
  },
  {
    value: "Normal",
    label: "Normal",
    icon: "🔵",
    color: "blue",
    bgColor: "bg-blue-50",
    textColor: "text-blue-600",
    hoverBg: "hover:bg-blue-100",
    borderColor: "border-blue-200",
  },
  {
    value: "Low",
    label: "Low",
    icon: "⬜",
    color: "gray",
    bgColor: "bg-gray-50",
    textColor: "text-gray-600",
    hoverBg: "hover:bg-gray-100",
    borderColor: "border-gray-200",
  },
];

export function PrioritySelector({
  taskId,
  currentPriority,
  onPriorityChange,
}: PrioritySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getCurrentPriorityConfig = () => {
    return PRIORITIES.find((p) => p.value === currentPriority);
  };

  const handlePrioritySelect = async (priority: string | null) => {
    setIsUpdating(true);
    try {
      // Just call the callback, let parent handle API
      onPriorityChange(priority);
      setIsOpen(false);
    } catch (error) {
      console.error("Error updating priority:", error);
      toast.error("Error updating priority");
    } finally {
      setIsUpdating(false);
    }
  };

  const currentConfig = getCurrentPriorityConfig();

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={(e) => {
          e.stopPropagation(); // Prevent event bubbling to backdrop
          setIsOpen(!isOpen);
        }}
        disabled={isUpdating}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
          currentConfig
            ? `${currentConfig.bgColor} ${currentConfig.borderColor} ${currentConfig.textColor}`
            : "bg-gray-50 border-gray-200 text-gray-600"
        } hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isUpdating ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : currentConfig ? (
          <span className="text-base">{currentConfig.icon}</span>
        ) : (
          <Flag className="w-4 h-4" />
        )}
        <span className="text-sm">
          {currentConfig ? currentConfig.label : "Set Priority"}
        </span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50"
          >
            <div className="p-2">
              {/* Header */}
              <div className="px-3 py-2 border-b border-gray-100 mb-1">
                <p className="text-xs text-gray-500">Task Priority</p>
              </div>

              {/* Priority Options */}
              {PRIORITIES.map((priority) => (
                <button
                  key={priority.value}
                  onClick={() => handlePrioritySelect(priority.value)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    currentPriority === priority.value
                      ? `${priority.bgColor} ${priority.textColor}`
                      : `text-gray-700 ${priority.hoverBg}`
                  }`}
                >
                  <span className="text-lg">{priority.icon}</span>
                  <span className="text-sm flex-1 text-left">
                    {priority.label}
                  </span>
                  {currentPriority === priority.value && (
                    <div className="w-2 h-2 rounded-full bg-current" />
                  )}
                </button>
              ))}

              {/* Clear Option */}
              {currentPriority && (
                <>
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={() => handlePrioritySelect(null)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-sm flex-1 text-left">Clear</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}