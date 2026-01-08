interface PriorityBadgeProps {
  priority: string | null;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

const PRIORITY_STYLES = {
  Urgent: {
    icon: "🚩",
    label: "Urgent",
    bgColor: "bg-red-50",
    textColor: "text-red-600",
    borderColor: "border-red-200",
  },
  High: {
    icon: "🟡",
    label: "High",
    bgColor: "bg-orange-50",
    textColor: "text-orange-600",
    borderColor: "border-orange-200",
  },
  Normal: {
    icon: "🔵",
    label: "Normal",
    bgColor: "bg-blue-50",
    textColor: "text-blue-600",
    borderColor: "border-blue-200",
  },
  Low: {
    icon: "⬜",
    label: "Low",
    bgColor: "bg-gray-50",
    textColor: "text-gray-600",
    borderColor: "border-gray-200",
  },
};

export function PriorityBadge({
  priority,
  size = "sm",
  showLabel = true,
}: PriorityBadgeProps) {
  if (!priority || !(priority in PRIORITY_STYLES)) {
    return null;
  }

  const config = PRIORITY_STYLES[priority as keyof typeof PRIORITY_STYLES];

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs gap-1",
    md: "px-2.5 py-1 text-sm gap-1.5",
    lg: "px-3 py-1.5 text-base gap-2",
  };

  const iconSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg border ${config.bgColor} ${config.textColor} ${config.borderColor} ${sizeClasses[size]}`}
    >
      <span className={iconSizes[size]}>{config.icon}</span>
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}
