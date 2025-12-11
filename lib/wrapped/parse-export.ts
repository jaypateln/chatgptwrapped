import type { ChatMessage, RawConversation, RawNode, Role } from './types';

/**
 * Parse ChatGPT export JSON into a flat array of messages
 */
export function parseExport(exportData: RawConversation[]): ChatMessage[] {
  const messages: ChatMessage[] = [];

  for (const conversation of exportData) {
    const conversationMessages = parseConversation(conversation);
    messages.push(...conversationMessages);
  }

  // Sort by creation date
  messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  return messages;
}

/**
 * Parse a single conversation from the export
 */
function parseConversation(conversation: RawConversation): ChatMessage[] {
  const messages: ChatMessage[] = [];
  const { mapping, id: conversationId, title } = conversation;

  if (!mapping) {
    return messages;
  }

  // Walk through all nodes in the mapping
  for (const nodeId of Object.keys(mapping)) {
    const node = mapping[nodeId];
    const message = extractMessage(node, conversationId, title);
    if (message) {
      messages.push(message);
    }
  }

  return messages;
}

/**
 * Extract a ChatMessage from a raw node if it contains valid message data
 */
function extractMessage(
  node: RawNode,
  conversationId: string,
  conversationTitle: string
): ChatMessage | null {
  const { message } = node;

  if (!message) {
    return null;
  }

  const { author, content, create_time, id } = message;

  // Skip system messages and tool calls for stats
  if (!author || !['user', 'assistant'].includes(author.role)) {
    return null;
  }

  // Extract text content from parts
  const textContent = extractTextContent(content);

  if (!textContent || textContent.trim().length === 0) {
    return null;
  }

  // Handle missing or invalid timestamps
  const createdAt = create_time
    ? new Date(create_time * 1000)
    : new Date();

  return {
    id,
    role: author.role as Role,
    content: textContent,
    createdAt,
    conversationId,
    conversationTitle: conversationTitle || 'Untitled'
  };
}

/**
 * Extract text content from message content object
 */
function extractTextContent(content: {
  content_type: string;
  parts?: string[];
}): string {
  if (!content || !content.parts) {
    return '';
  }

  // Filter and join string parts
  return content.parts
    .filter((part): part is string => typeof part === 'string')
    .join('\n')
    .trim();
}

/**
 * Filter messages by year
 */
export function filterMessagesByYear(
  messages: ChatMessage[],
  year: number
): ChatMessage[] {
  return messages.filter((msg) => msg.createdAt.getFullYear() === year);
}

/**
 * Get available years from messages
 */
export function getAvailableYears(messages: ChatMessage[]): number[] {
  const years = new Set<number>();

  for (const msg of messages) {
    years.add(msg.createdAt.getFullYear());
  }

  return Array.from(years).sort((a, b) => b - a);
}
