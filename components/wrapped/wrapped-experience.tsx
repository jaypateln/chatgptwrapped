"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  generateShareText,
  shareContent,
  type WrappedStats,
} from "@/lib/wrapped";

interface WrappedExperienceProps {
  stats: WrappedStats;
  onReset: () => void;
}

const GRADIENTS = [
  "from-slate-950 via-slate-900 to-slate-950", // Year intro - clean dark
  "from-cyan-950 via-blue-900 to-indigo-950", // Intro - cool blue
  "from-violet-950 via-purple-900 to-fuchsia-950", // Messages - vibrant purple
  "from-emerald-950 via-teal-800 to-cyan-900", // Topics - fresh teal
  "from-indigo-950 via-violet-900 to-purple-950", // Personality - deep indigo
  "from-orange-950 via-red-900 to-rose-950", // Streaks - fiery orange
  "from-pink-950 via-rose-900 to-fuchsia-950", // Fun stats - playful pink
  "from-slate-950 via-indigo-900 to-violet-950", // Summary - premium dark
  "from-fuchsia-950 via-purple-900 to-indigo-950", // Finale - gradient finale
];

// Floating orbs component for background decoration
function FloatingOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-20 -top-20 size-40 rounded-full bg-gradient-to-br from-cyan-500/30 to-blue-500/20 blur-3xl"
        animate={{
          x: [0, 30, 0],
          y: [0, 20, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-20 -right-20 size-40 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/20 blur-3xl"
        animate={{
          x: [0, -30, 0],
          y: [0, -20, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-1/2 top-1/3 size-32 -translate-x-1/2 rounded-full bg-gradient-to-br from-yellow-500/20 to-orange-500/10 blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

// Animated gradient mesh background
function GradientMesh() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Primary gradient blob */}
      <motion.div
        className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full opacity-30"
        style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)",
        }}
        animate={{
          x: [0, 50, 0],
          y: [0, 30, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Secondary gradient blob */}
      <motion.div
        className="absolute -bottom-1/4 -right-1/4 h-[500px] w-[500px] rounded-full opacity-30"
        style={{
          background: "radial-gradient(circle, rgba(236,72,153,0.4) 0%, transparent 70%)",
        }}
        animate={{
          x: [0, -40, 0],
          y: [0, -30, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Accent gradient */}
      <motion.div
        className="absolute left-1/3 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, rgba(34,211,238,0.5) 0%, transparent 70%)",
        }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.35, 0.2],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

const SLIDE_DURATION = 6000;

const YEAR_COLORS = [
  "text-blue-500",
  "text-purple-500",
  "text-pink-500",
  "text-rose-500",
  "text-orange-500",
  "text-cyan-500",
];

export function WrappedExperience({ stats, onReset }: WrappedExperienceProps) {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const [direction, setDirection] = React.useState<"next" | "prev">("next");
  const totalSlides = 9;

  const slideVariants = {
    enter: (dir: "next" | "prev") => ({
      x: dir === "next" ? 300 : -300,
      opacity: 0,
      scale: 0.8,
      rotateY: dir === "next" ? 15 : -15,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      rotateY: 0,
    },
    exit: (dir: "next" | "prev") => ({
      x: dir === "next" ? -300 : 300,
      opacity: 0,
      scale: 0.8,
      rotateY: dir === "next" ? -15 : 15,
    }),
  };

  const progressInterval = React.useRef<NodeJS.Timeout | null>(null);

  const downloadSummary = async () => {
    const slideElement = document.querySelector("[data-slide-card]") as HTMLElement;
    if (!slideElement) return;

    const { toPng } = await import("html-to-image");
    const dataUrl = await toPng(slideElement, {
      quality: 1,
      pixelRatio: 2,
      backgroundColor: "#0f172a",
    });

    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `chatgpt-wrapped-${stats.yearAnalyzed}.png`;
    link.click();
  };

  React.useEffect(() => {
    if (isPaused || currentSlide === totalSlides - 1) {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
      return;
    }

    setProgress(0);
    const startTime = Date.now();

    progressInterval.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = (elapsed / SLIDE_DURATION) * 100;

      if (newProgress >= 100) {
        setDirection("next");
        setCurrentSlide((prev) => Math.min(prev + 1, totalSlides - 1));
        setProgress(0);
      } else {
        setProgress(newProgress);
      }
    }, 50);

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [currentSlide, isPaused]);

  const nextSlide = () => {
    if (currentSlide < totalSlides - 1 && !isTransitioning) {
      setDirection("next");
      setIsTransitioning(true);
      setCurrentSlide((prev) => prev + 1);
      setProgress(0);
      setTimeout(() => setIsTransitioning(false), 500);
    }
  };

  const prevSlide = () => {
    if (!isTransitioning) {
      if (currentSlide > 0) {
        setDirection("prev");
        setIsTransitioning(true);
        setCurrentSlide((prev) => prev - 1);
        setProgress(0);
        setTimeout(() => setIsTransitioning(false), 500);
      } else {
        setProgress(0);
      }
    }
  };

  const handleCardTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isLeftSide = x < rect.width / 3;

    if (isLeftSide) {
      prevSlide();
    } else {
      nextSlide();
    }
  };

  const handleKeyDown = React.useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "Escape") {
        onReset();
      }
    },
    [currentSlide]
  );

  React.useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  const getPersonalityEmoji = () => {
    switch (stats.personalityType) {
      case "night-owl":
        return "🦉";
      case "early-bird":
        return "🐦";
      case "afternoon-warrior":
        return "☀️";
      default:
        return "⚡";
    }
  };

  const getPersonalityLabel = () => {
    switch (stats.personalityType) {
      case "night-owl":
        return "Night Owl";
      case "early-bird":
        return "Early Bird";
      case "afternoon-warrior":
        return "Afternoon Warrior";
      default:
        return "All-Day Chatter";
    }
  };

  const formatHour = (hour: number) => {
    if (hour === 0) return "12 AM";
    if (hour === 12) return "12 PM";
    return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
  };

  const slides = [
    // Slide 0: Year Intro
    <div
      key="year-intro"
      className="flex h-full flex-col items-center justify-center"
    >
      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-white/50"
      >
        Your Year in AI
      </motion.p>
      <div className="relative flex flex-col items-center gap-1">
        {YEAR_COLORS.map((color, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -50, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className={`text-7xl font-black tracking-tight ${color}`}
            style={{
              textShadow: index === 2 ? "0 0 40px currentColor" : "none",
            }}
          >
            {stats.yearAnalyzed}
          </motion.div>
        ))}
        {/* Glow effect */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.5, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="absolute inset-0 -z-10 blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)",
          }}
        />
      </div>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-6 text-sm text-white/40"
      >
        Tap to continue →
      </motion.p>
    </div>,

    // Slide 1: Intro
    <div
      key="intro"
      className="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
        className="relative"
      >
        <Sparkles className="size-16 text-cyan-400" />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 -z-10 blur-xl"
        >
          <Sparkles className="size-16 text-cyan-400" />
        </motion.div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-white/50"
      >
        Your {stats.yearAnalyzed} Journey
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-3 text-3xl font-bold leading-tight"
      >
        You and ChatGPT
        <br />
        got{" "}
        <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          real close.
        </span>
      </motion.h1>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-8 flex gap-4"
      >
        <div className="rounded-2xl bg-white/5 px-6 py-4 text-center">
          <p className="text-2xl font-black text-cyan-400">
            {formatNumber(stats.totalConversations)}
          </p>
          <p className="mt-1 text-xs text-white/50">conversations</p>
        </div>
        <div className="rounded-2xl bg-white/5 px-6 py-4 text-center">
          <p className="text-2xl font-black text-blue-400">
            {formatNumber(stats.totalUserMessages)}
          </p>
          <p className="mt-1 text-xs text-white/50">messages</p>
        </div>
      </motion.div>
    </div>,

    // Slide 1: Total Messages
    <div
      key="messages"
      className="flex h-full flex-col items-center justify-center gap-4 text-center"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-medium uppercase tracking-[0.2em] text-white/60"
      >
        Total Messages
      </motion.p>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
        className="relative"
      >
        <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-6xl font-black text-transparent">
          {formatNumber(stats.totalUserMessages)}
        </span>
        {/* Glow */}
        <div className="absolute inset-0 -z-10 blur-2xl opacity-50">
          <span className="text-6xl font-black text-cyan-400">
            {formatNumber(stats.totalUserMessages)}
          </span>
        </div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-xl font-semibold"
      >
        Messages Sent 🚀
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="max-w-[200px] text-sm text-white/50"
      >
        That&apos;s a lot of curiosity!
      </motion.p>
    </div>,

    // Slide 2: Topics
    <div
      key="topics"
      className="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-medium uppercase tracking-[0.2em] text-white/50"
      >
        Top Topics
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 text-xl font-bold"
      >
        You couldn&apos;t stop
        <br />
        <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          asking about...
        </span>
      </motion.h2>
      <div className="mt-8 flex w-full flex-col gap-3">
        {stats.topTopics.slice(0, 4).map((topic, index) => (
          <motion.div
            key={topic.label}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="flex items-center gap-4 rounded-2xl bg-white/5 px-5 py-4 backdrop-blur-sm"
          >
            <span className="text-3xl">{topic.emoji}</span>
            <div className="flex-1 text-left">
              <p className="font-semibold text-white">{topic.label}</p>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${topic.percentage}%` }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                />
              </div>
            </div>
            <span className="text-xl font-bold text-emerald-400">
              {topic.percentage}%
            </span>
          </motion.div>
        ))}
      </div>
    </div>,

    // Slide 3: Time of Day
    <div
      key="time"
      className="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-medium uppercase tracking-[0.2em] text-white/50"
      >
        Your Personality
      </motion.p>
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200 }}
        className="relative mt-4 text-7xl"
      >
        {getPersonalityEmoji()}
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 -z-10 blur-2xl opacity-50"
        >
          <span className="text-7xl">{getPersonalityEmoji()}</span>
        </motion.div>
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4 text-2xl font-bold"
      >
        You&apos;re a{" "}
        <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
          {getPersonalityLabel()}
        </span>
      </motion.h2>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6 flex gap-4"
      >
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
          <Clock className="size-5 text-violet-400" />
          <div className="text-left">
            <p className="text-[10px] uppercase text-white/50">Peak Hour</p>
            <p className="font-bold">{formatHour(stats.peakHour)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
          <Calendar className="size-5 text-purple-400" />
          <div className="text-left">
            <p className="text-[10px] uppercase text-white/50">Best Day</p>
            <p className="font-bold">{stats.peakDayOfWeek}</p>
          </div>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 w-full"
      >
        <p className="mb-2 text-[10px] uppercase tracking-wider text-white/40">
          Activity by Hour
        </p>
        <div className="flex h-16 w-full items-end justify-between gap-1 rounded-xl bg-white/5 p-3">
          {stats.messagesPerHour.map((hour, index) => {
            const maxCount = Math.max(
              ...stats.messagesPerHour.map((h) => h.count)
            );
            const height = maxCount > 0 ? (hour.count / maxCount) * 100 : 0;
            const isPeak = hour.hour === stats.peakHour;
            return (
              <motion.div
                key={hour.hour}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(height, 10)}%` }}
                transition={{ delay: 0.8 + index * 0.02 }}
                className={cn(
                  "w-full rounded-sm",
                  isPeak
                    ? "bg-gradient-to-t from-violet-500 to-purple-400"
                    : "bg-white/20"
                )}
              />
            );
          })}
        </div>
      </motion.div>
    </div>,

    // Slide 4: Streaks
    <div
      key="streaks"
      className="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-medium uppercase tracking-[0.2em] text-white/50"
      >
        Your Dedication
      </motion.p>
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200 }}
        className="relative mt-6"
      >
        <Flame className="size-20 text-orange-400" />
        {/* Animated glow */}
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 -z-10 blur-2xl"
        >
          <Flame className="size-20 text-orange-500" />
        </motion.div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4"
      >
        <span className="bg-gradient-to-r from-orange-400 via-red-400 to-yellow-400 bg-clip-text text-7xl font-black text-transparent">
          {stats.longestStreakDays}
        </span>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-2 text-2xl font-bold"
      >
        Day Streak
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex gap-4"
      >
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-5 py-4">
          <Trophy className="size-6 text-yellow-400" />
          <div className="text-left">
            <p className="text-2xl font-black text-yellow-400">{stats.activeDaysCount}</p>
            <p className="text-xs text-white/50">Active Days</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-5 py-4">
          <Calendar className="size-6 text-orange-400" />
          <div className="text-left">
            <p className="text-2xl font-black text-orange-400">{stats.peakDayOfWeek}</p>
            <p className="text-xs text-white/50">Best Day</p>
          </div>
        </div>
      </motion.div>
    </div>,

    // Slide 5: Fun Stats
    <div
      key="fun"
      className="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-medium uppercase tracking-[0.2em] text-white/50"
      >
        Fun Facts
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 text-xl font-bold"
      >
        Quick Stats{" "}
        <span className="bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
          ✨
        </span>
      </motion.h2>
      <div className="mt-6 flex w-full flex-col gap-3">
        {stats.funStats.slice(0, 4).map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="flex items-center gap-4 rounded-2xl bg-white/5 px-5 py-4"
          >
            <span className="text-3xl">{stat.emoji}</span>
            <div className="flex-1 text-left">
              <p className="text-sm text-white/60">{stat.label}</p>
            </div>
            <span className="text-2xl font-bold text-pink-400">
              {stat.value}
            </span>
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-6 w-full rounded-2xl bg-gradient-to-r from-pink-500/20 to-rose-500/20 px-6 py-4"
      >
        <p className="text-3xl font-black bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
          {formatNumber(stats.totalWords)}
        </p>
        <p className="mt-1 text-sm text-white/60">words typed this year</p>
      </motion.div>
    </div>,

    // Slide 7: Summary (final slide - downloadable)
    <div
      key="summary"
      className="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-medium uppercase tracking-[0.2em] text-white/50"
      >
        ChatGPT Wrapped
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-3xl font-black text-transparent"
      >
        {stats.yearAnalyzed}
      </motion.h2>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6 grid w-full grid-cols-2 gap-3"
      >
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-2xl font-black text-cyan-400">
            {formatNumber(stats.totalConversations)}
          </p>
          <p className="mt-1 text-xs text-white/50">Conversations</p>
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-2xl font-black text-blue-400">
            {formatNumber(stats.totalUserMessages)}
          </p>
          <p className="mt-1 text-xs text-white/50">Messages</p>
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-2xl font-black text-orange-400">
            {stats.longestStreakDays} 🔥
          </p>
          <p className="mt-1 text-xs text-white/50">Day Streak</p>
        </div>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-2xl font-black text-purple-400">
            {stats.activeDaysCount}
          </p>
          <p className="mt-1 text-xs text-white/50">Active Days</p>
        </div>
      </motion.div>

      {/* Top Topics */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-5 w-full"
      >
        <div className="flex flex-wrap justify-center gap-2">
          {stats.topTopics.slice(0, 3).map((topic) => (
            <span
              key={topic.label}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium"
            >
              {topic.emoji} {topic.label}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Personality & Peak */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-4 flex items-center gap-3"
      >
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2">
          <span className="text-xl">{getPersonalityEmoji()}</span>
          <span className="text-sm font-medium">{getPersonalityLabel()}</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2">
          <Clock className="size-4 text-violet-400" />
          <span className="text-sm font-medium">{formatHour(stats.peakHour)}</span>
        </div>
      </motion.div>

      {/* Total Words */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-4 w-full rounded-2xl bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 px-6 py-4"
      >
        <p className="text-3xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          {formatNumber(stats.totalWords)}
        </p>
        <p className="mt-1 text-sm text-white/60">words typed</p>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-5 flex gap-3"
      >
        <Button
          size="sm"
          variant="outline"
          className="gap-2 rounded-xl border-white/20 px-5 py-2.5 text-white hover:bg-white/10"
          onClick={async () => {
            const shareText = generateShareText(stats);
            await shareContent({
              title: `My ChatGPT Wrapped ${stats.yearAnalyzed}`,
              text: shareText,
              url: window.location.href,
            });
          }}
        >
          <Share2 className="size-4" />
          Share
        </Button>
        <Button
          size="sm"
          className="gap-2 rounded-xl bg-white px-5 py-2.5 text-black hover:bg-white/90"
          onClick={downloadSummary}
        >
          <Download className="size-4" />
          Save
        </Button>
      </motion.div>

      {/* Follow Link */}
      <motion.a
        href="https://x.com/jaypatel1_"
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-4 flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
      >
        <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        @jaypatel1_
      </motion.a>

      {/* Start Over */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        onClick={onReset}
        className="mt-2 flex items-center gap-1.5 text-xs text-white/30 transition-colors hover:text-white/60"
      >
        <RotateCcw className="size-3" />
        Start over
      </motion.button>
    </div>,

    // Slide 8: Finale / Follow
    <div
      key="finale"
      className="flex h-full flex-col items-center justify-center gap-4 text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="relative text-6xl"
      >
        🎁
        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 -z-10 blur-2xl"
        >
          <span className="text-6xl opacity-50">🎁</span>
        </motion.div>
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-3xl font-black text-transparent"
      >
        That&apos;s a wrap!
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="max-w-[240px] text-sm text-white/60"
      >
        Enjoyed this? Follow me for more cool projects and AI experiments.
      </motion.p>
      <motion.a
        href="https://x.com/jaypatel1_"
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        className="mt-2 flex items-center gap-2 rounded-full bg-gradient-to-r from-white to-gray-100 px-6 py-3 font-bold text-black shadow-lg shadow-white/20"
      >
        <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Follow @jaypatel1_
      </motion.a>
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        onClick={onReset}
        className="mt-4 flex items-center gap-1.5 text-sm text-white/40 transition-colors hover:text-white/70"
      >
        <RotateCcw className="size-3" />
        Start over
      </motion.button>
    </div>,
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950 p-4">
      {/* Left Arrow */}
      <button
        onClick={prevSlide}
        disabled={currentSlide === 0}
        className={cn(
          "absolute left-4 z-30 flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-white/20 md:left-[calc(50%-220px)]",
          currentSlide === 0 && "cursor-not-allowed opacity-30"
        )}
      >
        <ChevronLeft className="size-6" />
      </button>

      {/* Right Arrow */}
      <button
        onClick={nextSlide}
        disabled={currentSlide === totalSlides - 1}
        className={cn(
          "absolute right-4 z-30 flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:bg-white/20 md:right-[calc(50%-220px)]",
          currentSlide === totalSlides - 1 && "cursor-not-allowed opacity-30"
        )}
      >
        <ChevronRight className="size-6" />
      </button>

      {/* Phone Card */}
      <div
        data-slide-card
        className={cn(
          "relative h-[700px] w-full max-w-[395px] overflow-hidden rounded-3xl bg-gradient-to-b text-white transition-all duration-500",
          "shadow-[0_0_60px_-15px_rgba(0,200,255,0.3),0_25px_50px_-12px_rgba(0,0,0,0.5)]",
          "ring-1 ring-white/10",
          GRADIENTS[currentSlide]
        )}
      >
        {/* Animated background effects */}
        <GradientMesh />
        <FloatingOrbs />

        {/* Gradient overlay for depth */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
        {/* Progress Bars */}
        <div className="absolute inset-x-0 top-0 z-20 flex gap-1 p-3">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <div
              key={index}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
            >
              <motion.div
                className="h-full bg-white"
                initial={{ width: "0%" }}
                animate={{
                  width:
                    index < currentSlide
                      ? "100%"
                      : index === currentSlide
                      ? `${progress}%`
                      : "0%",
                }}
                transition={{ duration: 0.1 }}
              />
            </div>
          ))}
        </div>

        {/* Tap zones - hidden on summary and finale slides to allow button clicks */}
        {currentSlide !== totalSlides - 1 && currentSlide !== totalSlides - 2 && (
          <div
            className="absolute inset-0 z-10 flex cursor-pointer"
            onClick={handleCardTap}
            onMouseDown={() => setIsPaused(true)}
            onMouseUp={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div className="w-1/3" />
            <div className="w-2/3" />
          </div>
        )}

        {/* Subtle overlay during transition */}
        <AnimatePresence>
          {isTransitioning && (
            <motion.div
              className="pointer-events-none absolute inset-0 z-30 bg-black/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
        </AnimatePresence>

        {/* Slide Content */}
        <div className="relative z-0 flex h-full items-center justify-center px-4 pb-16 pt-12" style={{ perspective: "1000px" }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.3 },
                scale: { duration: 0.4 },
                rotateY: { duration: 0.4 },
              }}
              className="size-full"
              style={{ transformStyle: "preserve-3d" }}
            >
              {slides[currentSlide]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-end gap-2 p-3">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            {isPaused ? (
              <Play className="size-4" />
            ) : (
              <Pause className="size-4" />
            )}
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 text-center text-xs text-white/30">
        Powered by{" "}
        <button onClick={onReset} className="underline hover:text-white/50">
          ChatGPT Wrapped
        </button>
      </div>
    </div>
  );
}
