import { useState, useCallback, useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AtSign, User, CheckSquare, X } from "lucide-react";
import type { MentionData } from "../utils/mentions";

interface MentionSuggestion {
  id: string;
  displayText: string;
  type: "User" | "Task";
  avatar: string | null;
}

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (rawContent: string, mentions: MentionData[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export interface MentionInputHandle {
  submit: () => void;
}

export const MentionInput = forwardRef<MentionInputHandle, MentionInputProps>(({
  value,
  onChange,
  onSubmit,
  placeholder = "Viết comment... (gõ @ để tag)",
  disabled = false,
  className = "",
}, ref) => {
  const [suggestions, setSuggestions] = useState<MentionSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mentionTriggerPos, setMentionTriggerPos] = useState<number>(-1);
  const [searchQuery, setSearchQuery] = useState("");
  const [mentions, setMentions] = useState<MentionData[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  // Expose submit method to parent
  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  // Search for mentions
  const searchMentions = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/mention/search?query=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data: MentionSuggestion[] = await response.json();
        console.log("🔍 [MENTIONS] Search results:", data);
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
        setSelectedIndex(0);
      } else {
        console.warn("⚠️ [MENTIONS] Search API returned:", response.status);
        
        // Fallback: Show empty state or mock data for development
        if (response.status === 400 || response.status === 404) {
          console.log("💡 [MENTIONS] Backend endpoint not implemented yet");
          // You can add mock data here for testing:
          // setSuggestions([
          //   { id: "mock-1", displayText: "John Doe", type: "User", avatar: null },
          //   { id: "mock-2", displayText: "Test Task", type: "Task", avatar: null },
          // ]);
        }
        setSuggestions([]);
      }
    } catch (error) {
      console.error("❌ [MENTIONS] Error searching mentions:", error);
      setSuggestions([]);
    }
  }, []);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);

    const cursorPos = e.target.selectionStart;

    // Detect @ trigger
    const textBeforeCursor = newValue.substring(0, cursorPos);
    const lastAtPos = textBeforeCursor.lastIndexOf("@");

    if (lastAtPos !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtPos + 1);
      
      // Check if still in mention mode (no space after @)
      if (!textAfterAt.includes(" ") && textAfterAt.length < 50) {
        setMentionTriggerPos(lastAtPos);
        setSearchQuery(textAfterAt);
        
        // Debounce search
        if (searchTimeoutRef.current) {
          clearTimeout(searchTimeoutRef.current);
        }
        searchTimeoutRef.current = setTimeout(() => {
          searchMentions(textAfterAt);
        }, 300);
      } else {
        setShowSuggestions(false);
        setMentionTriggerPos(-1);
      }
    } else {
      setShowSuggestions(false);
      setMentionTriggerPos(-1);
    }
  };

  // Insert mention
  const insertMention = (suggestion: MentionSuggestion) => {
    if (mentionTriggerPos === -1) return;

    const beforeMention = value.substring(0, mentionTriggerPos);
    const afterCursor = value.substring(inputRef.current?.selectionStart || value.length);
    
    // Insert display text with marker
    const newValue = `${beforeMention}@${suggestion.displayText} ${afterCursor}`;
    onChange(newValue);

    // Store mention data
    const newMention: MentionData = {
      id: suggestion.id,
      display: suggestion.displayText,
      type: suggestion.type,
    };
    
    setMentions((prev) => [...prev, newMention]);
    
    // Close suggestions
    setShowSuggestions(false);
    setMentionTriggerPos(-1);
    setSuggestions([]);
    
    // Focus back
    setTimeout(() => {
      inputRef.current?.focus();
      const newCursorPos = beforeMention.length + suggestion.displayText.length + 2;
      inputRef.current?.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);

    console.log("✅ [MENTIONS] Added:", newMention);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSuggestions) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      
      case "Enter":
      case "Tab":
        e.preventDefault();
        if (suggestions[selectedIndex]) {
          insertMention(suggestions[selectedIndex]);
        }
        break;
      
      case "Escape":
        e.preventDefault();
        setShowSuggestions(false);
        setMentionTriggerPos(-1);
        break;
    }
  };

  // Handle submit
  const handleSubmit = () => {
    if (!value.trim() || disabled) return;

    // Format mentions for backend
    let formattedContent = value;
    mentions.forEach((mention) => {
      const mentionPattern = new RegExp(`@${mention.display}\\b`, "g");
      formattedContent = formattedContent.replace(
        mentionPattern,
        `@[${mention.display}](${mention.type}:${mention.id})`
      );
    });

    console.log("📤 [MENTIONS] Submitting:", formattedContent);
    console.log("📤 [MENTIONS] Mentions:", mentions);

    onSubmit(formattedContent, mentions);
    
    // Reset
    setMentions([]);
  };

  return (
    <div className="relative">
      <textarea
        ref={inputRef}
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={2}
        className={`w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none ${className}`}
      />

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-50"
          >
            <div className="max-h-64 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.type}-${suggestion.id}`}
                  onClick={() => insertMention(suggestion)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    index === selectedIndex
                      ? "bg-blue-50 border-l-2 border-blue-500"
                      : "hover:bg-gray-50"
                  }`}
                >
                  {/* Avatar or Icon */}
                  <div className="w-8 h-8 flex-shrink-0">
                    {suggestion.avatar ? (
                      <img
                        src={suggestion.avatar}
                        alt={suggestion.displayText}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : suggestion.type === "User" ? (
                      <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-400 to-emerald-400 rounded-full flex items-center justify-center">
                        <CheckSquare className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {suggestion.displayText}
                    </div>
                    <div className="text-xs text-gray-500">
                      {suggestion.type === "User" ? "Người dùng" : "Task"}
                    </div>
                  </div>

                  {/* Type Badge */}
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      suggestion.type === "User"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {suggestion.type === "User" ? (
                      <User className="w-3 h-3" />
                    ) : (
                      <CheckSquare className="w-3 h-3" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Hint */}
            <div className="border-t border-gray-100 px-4 py-2 bg-gray-50">
              <p className="text-xs text-gray-500">
                ↑↓ di chuyển • Enter/Tab chọn • Esc đóng
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Mentions Pills */}
      {mentions.length > 0 && (
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="text-xs text-gray-500">Đã tag:</span>
          {mentions.map((mention, index) => (
            <div
              key={`${mention.type}-${mention.id}-${index}`}
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                mention.type === "User"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {mention.type === "User" ? (
                <User className="w-3 h-3" />
              ) : (
                <CheckSquare className="w-3 h-3" />
              )}
              <span>@{mention.display}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

MentionInput.displayName = "MentionInput";