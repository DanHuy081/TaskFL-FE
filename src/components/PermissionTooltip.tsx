import { Lock } from "lucide-react";

interface PermissionTooltipProps {
  message: string;
  children: React.ReactNode;
  disabled: boolean;
}

export function PermissionTooltip({ message, children, disabled }: PermissionTooltipProps) {
  if (!disabled) return <>{children}</>;

  return (
    <div className="relative group">
      <div className="pointer-events-none opacity-60">
        {children}
      </div>
      
      {/* Lock Icon Overlay */}
      <div className="absolute top-1/2 right-2 -translate-y-1/2 pointer-events-none">
        <Lock className="w-4 h-4 text-gray-400" />
      </div>

      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-lg">
        {message}
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
          <div className="w-2 h-2 bg-gray-900 rotate-45"></div>
        </div>
      </div>
    </div>
  );
}
