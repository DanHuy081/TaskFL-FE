// Mention utility functions for parsing and formatting

export interface MentionData {
  id: string;
  display: string;
  type: "User" | "Task";
}

/**
 * Parse raw text from backend: @[Display Name](Type:ID)
 * Returns array of segments to render
 */
export interface ParsedSegment {
  type: "text" | "mention";
  content: string;
  data?: MentionData;
}

export function parseCommentText(rawText: string): ParsedSegment[] {
  const regex = /@\[(.*?)\]\((User|Task):(.*?)\)/g;
  const segments: ParsedSegment[] = [];
  let lastIndex = 0;

  let match;
  while ((match = regex.exec(rawText)) !== null) {
    // Add plain text before mention
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        content: rawText.substring(lastIndex, match.index),
      });
    }

    // Add mention
    segments.push({
      type: "mention",
      content: match[1], // Display name
      data: {
        id: match[3],
        display: match[1],
        type: match[2] as "User" | "Task",
      },
    });

    lastIndex = regex.lastIndex;
  }

  // Add remaining text
  if (lastIndex < rawText.length) {
    segments.push({
      type: "text",
      content: rawText.substring(lastIndex),
    });
  }

  return segments;
}

/**
 * Convert display text with mentions to backend format
 * Input: Plain text with @mentions as spans/markers
 * Output: @[Display Name](Type:ID) format
 */
export function formatMentionForBackend(
  plainText: string,
  mentions: MentionData[]
): string {
  let result = plainText;

  // Replace each mention with the backend format
  mentions.forEach((mention) => {
    // Find @mention in text and replace with formatted version
    const mentionPattern = new RegExp(`@${mention.display}\\b`, "g");
    result = result.replace(
      mentionPattern,
      `@[${mention.display}](${mention.type}:${mention.id})`
    );
  });

  return result;
}

/**
 * Extract plain display names from formatted text
 * @[John Doe](User:123) -> @John Doe
 */
export function extractPlainText(formattedText: string): string {
  return formattedText.replace(
    /@\[(.*?)\]\((User|Task):.*?\)/g,
    "@$1"
  );
}
