import type {
  ChatMessage,
  DailyCount,
  FunStat,
  HourlyCount,
  TopicCount,
  WordCount,
  WrappedStats
} from './types';

// Common English stopwords to exclude from word frequency
const STOPWORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
  'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
  'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
  'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
  'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
  'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
  'is', 'are', 'was', 'were', 'been', 'being', 'has', 'had', 'does', 'did',
  'im', "i'm", "it's", "don't", "doesn't", "didn't", "won't", "wouldn't", "can't",
  'please', 'thanks', 'thank', 'yes', 'no', 'okay', 'ok', 'sure', 'yeah', 'hey',
  'hi', 'hello', 'help', 'need', 'let', 'using', 'used', 'here', 'there'
]);

// Topic keywords for categorization
const TOPIC_KEYWORDS: Record<string, { keywords: string[]; emoji: string }> = {
  'Coding & Tech': {
    keywords: [
      'code', 'coding', 'programming', 'javascript', 'typescript', 'python', 'react',
      'node', 'api', 'function', 'bug', 'error', 'database', 'sql', 'html', 'css',
      'git', 'github', 'deploy', 'server', 'frontend', 'backend', 'algorithm', 'debug',
      'variable', 'array', 'object', 'class', 'component', 'nextjs', 'tailwind'
    ],
    emoji: '💻'
  },
  'Writing & Content': {
    keywords: [
      'write', 'writing', 'essay', 'article', 'blog', 'email', 'letter', 'story',
      'content', 'copy', 'draft', 'edit', 'proofread', 'grammar', 'paragraph',
      'sentence', 'headline', 'title', 'summary', 'rewrite'
    ],
    emoji: '✍️'
  },
  'Learning & Education': {
    keywords: [
      'learn', 'study', 'exam', 'assignment', 'homework', 'course', 'university',
      'college', 'school', 'lecture', 'tutorial', 'explain', 'understand', 'concept',
      'theory', 'research', 'thesis', 'paper', 'quiz', 'test'
    ],
    emoji: '📚'
  },
  'Business & Startups': {
    keywords: [
      'startup', 'business', 'saas', 'revenue', 'pricing', 'marketing', 'sales',
      'customer', 'product', 'launch', 'mvp', 'investor', 'pitch', 'growth',
      'strategy', 'market', 'competitor', 'monetize', 'profit', 'entrepreneur'
    ],
    emoji: '🚀'
  },
  'Productivity': {
    keywords: [
      'productivity', 'routine', 'habit', 'schedule', 'organize', 'plan', 'goal',
      'focus', 'time', 'management', 'workflow', 'efficient', 'task', 'todo',
      'priority', 'deadline', 'calendar', 'remind'
    ],
    emoji: '⚡'
  },
  'Creative': {
    keywords: [
      'design', 'creative', 'art', 'image', 'logo', 'brand', 'color', 'style',
      'illustration', 'graphic', 'visual', 'ui', 'ux', 'mockup', 'prototype',
      'figma', 'photoshop', 'canvas'
    ],
    emoji: '🎨'
  },
  'Life & Personal': {
    keywords: [
      'life', 'personal', 'advice', 'relationship', 'friend', 'family', 'health',
      'mental', 'stress', 'anxiety', 'motivation', 'inspiration', 'decision',
      'choice', 'career', 'job', 'interview'
    ],
    emoji: '🧠'
  }
};

// Fun stat patterns to detect
const FUN_PATTERNS: { pattern: RegExp; label: string; emoji: string }[] = [
  { pattern: /thank you|thanks/gi, label: 'Said "thank you"', emoji: '🙏' },
  { pattern: /please/gi, label: 'Said "please"', emoji: '😊' },
  { pattern: /\?/g, label: 'Asked questions', emoji: '❓' },
  { pattern: /help/gi, label: 'Asked for help', emoji: '🆘' },
  { pattern: /sorry/gi, label: 'Apologized', emoji: '😅' },
  { pattern: /amazing|awesome|great|excellent/gi, label: 'Gave compliments', emoji: '⭐' },
  { pattern: /confused|don't understand|unclear/gi, label: 'Was confused', emoji: '🤔' },
  { pattern: /urgent|asap|quickly|hurry/gi, label: 'Was in a hurry', emoji: '⏰' }
];

/**
 * Compute all wrapped stats from messages
 */
export function computeStats(messages: ChatMessage[]): WrappedStats {
  if (messages.length === 0) {
    return createEmptyStats();
  }

  const userMessages = messages.filter((m) => m.role === 'user');
  const assistantMessages = messages.filter((m) => m.role === 'assistant');
  const conversationIds = new Set(messages.map((m) => m.conversationId));

  // Date range
  const sortedMessages = [...messages].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
  );
  const firstMessage = sortedMessages[0];
  const lastMessage = sortedMessages[sortedMessages.length - 1];

  // Activity patterns
  const messagesPerDay = computeMessagesPerDay(userMessages);
  const messagesPerHour = computeMessagesPerHour(userMessages);
  const messagesPerDayOfWeek = computeMessagesPerDayOfWeek(userMessages);

  // Streaks
  const { longestStreak, currentStreak, activeDays } = computeStreaks(userMessages);

  // Content analysis
  const allUserText = userMessages.map((m) => m.content).join(' ');
  const topWords = computeTopWords(allUserText);
  const topTopics = computeTopTopics(userMessages);
  const totalWords = countTotalWords(allUserText);
  const averageMessageLength = totalWords / Math.max(userMessages.length, 1);

  // Fun stats
  const funStats = computeFunStats(userMessages);

  // Peak activity
  const peakHour = findPeakHour(messagesPerHour);
  const peakDayOfWeek = findPeakDayOfWeek(messagesPerDayOfWeek);
  const busiestDay = findBusiestDay(messagesPerDay);

  // Personality type
  const personalityType = determinePersonalityType(peakHour);

  return {
    totalMessages: messages.length,
    totalUserMessages: userMessages.length,
    totalAssistantMessages: assistantMessages.length,
    totalConversations: conversationIds.size,
    totalWords,

    firstMessageAt: firstMessage?.createdAt ?? null,
    lastMessageAt: lastMessage?.createdAt ?? null,
    yearAnalyzed: firstMessage?.createdAt.getFullYear() ?? new Date().getFullYear(),

    messagesPerDay,
    messagesPerHour,
    messagesPerDayOfWeek,

    longestStreakDays: longestStreak,
    currentStreakDays: currentStreak,
    activeDaysCount: activeDays,

    topWords,
    topTopics,
    averageMessageLength: Math.round(averageMessageLength),

    funStats,

    peakHour,
    peakDayOfWeek,
    busiestDay,

    personalityType
  };
}

function createEmptyStats(): WrappedStats {
  return {
    totalMessages: 0,
    totalUserMessages: 0,
    totalAssistantMessages: 0,
    totalConversations: 0,
    totalWords: 0,
    firstMessageAt: null,
    lastMessageAt: null,
    yearAnalyzed: new Date().getFullYear(),
    messagesPerDay: [],
    messagesPerHour: Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0 })),
    messagesPerDayOfWeek: [],
    longestStreakDays: 0,
    currentStreakDays: 0,
    activeDaysCount: 0,
    topWords: [],
    topTopics: [],
    averageMessageLength: 0,
    funStats: [],
    peakHour: 12,
    peakDayOfWeek: 'Monday',
    busiestDay: null,
    personalityType: 'all-day'
  };
}

function computeMessagesPerDay(messages: ChatMessage[]): DailyCount[] {
  const counts = new Map<string, number>();

  for (const msg of messages) {
    const dateStr = msg.createdAt.toISOString().split('T')[0];
    counts.set(dateStr, (counts.get(dateStr) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function computeMessagesPerHour(messages: ChatMessage[]): HourlyCount[] {
  const counts = Array(24).fill(0);

  for (const msg of messages) {
    const hour = msg.createdAt.getHours();
    counts[hour]++;
  }

  return counts.map((count, hour) => ({ hour, count }));
}

function computeMessagesPerDayOfWeek(
  messages: ChatMessage[]
): { day: string; count: number }[] {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const counts = Array(7).fill(0);

  for (const msg of messages) {
    const dayIndex = msg.createdAt.getDay();
    counts[dayIndex]++;
  }

  return days.map((day, index) => ({ day, count: counts[index] }));
}

function computeStreaks(messages: ChatMessage[]): {
  longestStreak: number;
  currentStreak: number;
  activeDays: number;
} {
  if (messages.length === 0) {
    return { longestStreak: 0, currentStreak: 0, activeDays: 0 };
  }

  // Get unique dates
  const dates = new Set<string>();
  for (const msg of messages) {
    dates.add(msg.createdAt.toISOString().split('T')[0]);
  }

  const sortedDates = Array.from(dates).sort();
  const activeDays = sortedDates.length;

  if (sortedDates.length === 0) {
    return { longestStreak: 0, currentStreak: 0, activeDays: 0 };
  }

  let longestStreak = 1;
  let currentStreak = 1;
  let tempStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = new Date(sortedDates[i - 1]);
    const currDate = new Date(sortedDates[i]);
    const diffDays = Math.round(
      (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 1) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  // Check if current streak is still active (within last 2 days)
  const lastDate = new Date(sortedDates[sortedDates.length - 1]);
  const today = new Date();
  const daysSinceLastChat = Math.round(
    (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceLastChat <= 1) {
    currentStreak = tempStreak;
  } else {
    currentStreak = 0;
  }

  return { longestStreak, currentStreak, activeDays };
}

function computeTopWords(text: string): WordCount[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));

  const counts = new Map<string, number>();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);
}

function computeTopTopics(messages: ChatMessage[]): TopicCount[] {
  const topicCounts = new Map<string, number>();
  let totalMatches = 0;

  for (const msg of messages) {
    const text = msg.content.toLowerCase();

    for (const [topic, { keywords }] of Object.entries(TOPIC_KEYWORDS)) {
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
          totalMatches++;
          break; // Only count once per message per topic
        }
      }
    }
  }

  return Array.from(topicCounts.entries())
    .map(([label, count]) => ({
      label,
      emoji: TOPIC_KEYWORDS[label]?.emoji ?? '📌',
      count,
      percentage: Math.round((count / Math.max(messages.length, 1)) * 100)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function countTotalWords(text: string): number {
  return text.split(/\s+/).filter((word) => word.length > 0).length;
}

function computeFunStats(messages: ChatMessage[]): FunStat[] {
  const stats: FunStat[] = [];
  const allText = messages.map((m) => m.content).join(' ');

  for (const { pattern, label, emoji } of FUN_PATTERNS) {
    const matches = allText.match(pattern);
    if (matches && matches.length > 0) {
      stats.push({
        label,
        value: matches.length,
        emoji
      });
    }
  }

  // Add message length stats
  const longestMessage = messages.reduce(
    (max, msg) => (msg.content.length > max.content.length ? msg : max),
    messages[0]
  );

  if (longestMessage) {
    stats.push({
      label: 'Longest message',
      value: `${longestMessage.content.length} chars`,
      emoji: '📝'
    });
  }

  return stats.sort((a, b) => {
    const aVal = typeof a.value === 'number' ? a.value : 0;
    const bVal = typeof b.value === 'number' ? b.value : 0;
    return bVal - aVal;
  }).slice(0, 6);
}

function findPeakHour(hourlyData: HourlyCount[]): number {
  return hourlyData.reduce(
    (peak, curr) => (curr.count > peak.count ? curr : peak),
    hourlyData[0]
  ).hour;
}

function findPeakDayOfWeek(dayData: { day: string; count: number }[]): string {
  return dayData.reduce(
    (peak, curr) => (curr.count > peak.count ? curr : peak),
    dayData[0]
  ).day;
}

function findBusiestDay(dailyData: DailyCount[]): { date: string; count: number } | null {
  if (dailyData.length === 0) return null;
  return dailyData.reduce((max, curr) => (curr.count > max.count ? curr : max));
}

function determinePersonalityType(
  peakHour: number
): 'night-owl' | 'early-bird' | 'afternoon-warrior' | 'all-day' {
  if (peakHour >= 22 || peakHour < 5) {
    return 'night-owl';
  } else if (peakHour >= 5 && peakHour < 10) {
    return 'early-bird';
  } else if (peakHour >= 12 && peakHour < 17) {
    return 'afternoon-warrior';
  }
  return 'all-day';
}
