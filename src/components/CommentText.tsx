import { parseCommentText } from "../utils/mentions";

interface CommentTextProps {
  text: string;
  onUserClick?: (userId: string) => void;
  onTaskClick?: (taskId: string) => void;
}

export function CommentText({ text, onUserClick, onTaskClick }: CommentTextProps) {
  const segments = parseCommentText(text);

  return (
    <p className="text-sm text-gray-700">
      {segments.map((segment, index) => {
        if (segment.type === "text") {
          return <span key={index}>{segment.content}</span>;
        }

        // Render mention
        if (segment.data?.type === "User") {
          return (
            <button
              key={index}
              onClick={() => onUserClick?.(segment.data!.id)}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium hover:bg-blue-200 transition-colors"
              title={`User: ${segment.data.display}`}
            >
              @{segment.data.display}
            </button>
          );
        }

        if (segment.data?.type === "Task") {
          return (
            <button
              key={index}
              onClick={() => onTaskClick?.(segment.data!.id)}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-medium hover:bg-green-200 transition-colors"
              title={`Task: ${segment.data.display}`}
            >
              #{segment.data.display}
            </button>
          );
        }

        return null;
      })}
    </p>
  );
}
