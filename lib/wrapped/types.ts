// ChatGPT Export Types
export type Role = 'user' | 'assistant' | 'system' | 'tool';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: Date;
  conversationId: string;
  conversationTitle: string;
}

// Raw ChatGPT export structure
export interface RawConversation {
  title: string;
  create_time: number;
  update_time: number;
  mapping: Record<string, RawNode>;
  id: string;
}

export interface RawNode {
  id: string;
  message?: {
    id: string;
    author: {
      role: Role;
    };
    create_time?: number;
    content: {
      content_type: string;
      parts?: string[];
    };
  };
  parent?: string;
  children?: string[];
}

// Wrapped Stats
export interface DailyCount {
  date: string;
  count: number;
}

export interface HourlyCount {
  hour: number;
  count: number;
}

export interface WordCount {
  word: string;
  count: number;
}

export interface TopicCount {
  label: string;
  emoji: string;
  count: number;
  percentage: number;
}

export interface FunStat {
  label: string;
  value: string | number;
  emoji: string;
}

export interface WrappedStats {
  // Core counts
  totalMessages: number;
  totalUserMessages: number;
  totalAssistantMessages: number;
  totalConversations: number;
  totalWords: number;

  // Date range
  firstMessageAt: Date | null;
  lastMessageAt: Date | null;
  yearAnalyzed: number;

  // Activity patterns
  messagesPerDay: DailyCount[];
  messagesPerHour: HourlyCount[];
  messagesPerDayOfWeek: { day: string; count: number }[];

  // Streaks
  longestStreakDays: number;
  currentStreakDays: number;
  activeDaysCount: number;

  // Content analysis
  topWords: WordCount[];
  topTopics: TopicCount[];
  averageMessageLength: number;

  // Fun stats
  funStats: FunStat[];

  // Peak activity
  peakHour: number;
  peakDayOfWeek: string;
  busiestDay: { date: string; count: number } | null;

  // Personality
  personalityType: 'night-owl' | 'early-bird' | 'afternoon-warrior' | 'all-day';
}

// Slide types for the wrapped experience
export type SlideType =
  | 'intro'
  | 'total-messages'
  | 'topics'
  | 'time-of-day'
  | 'streaks'
  | 'fun-stats'
  | 'finale';

export interface WrappedSlide {
  type: SlideType;
  title: string;
  gradient: string;
}

export const WRAPPED_SLIDES: WrappedSlide[] = [
  {
    type: 'intro',
    title: 'Your Year with ChatGPT',
    gradient: 'from-violet-600 via-purple-600 to-indigo-700'
  },
  {
    type: 'total-messages',
    title: 'Total Messages',
    gradient: 'from-pink-500 via-rose-500 to-red-500'
  },
  {
    type: 'topics',
    title: 'Your Top Topics',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500'
  },
  {
    type: 'time-of-day',
    title: 'When You Chat',
    gradient: 'from-amber-500 via-orange-500 to-red-500'
  },
  {
    type: 'streaks',
    title: 'Your Dedication',
    gradient: 'from-blue-500 via-indigo-500 to-purple-500'
  },
  {
    type: 'fun-stats',
    title: 'Fun Facts',
    gradient: 'from-fuchsia-500 via-pink-500 to-rose-500'
  },
  {
    type: 'finale',
    title: "That's a Wrap!",
    gradient: 'from-violet-600 via-purple-600 to-indigo-700'
  }
];
