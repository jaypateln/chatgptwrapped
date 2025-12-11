"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Upload } from "lucide-react";

import { WrappedExperience } from "@/components/wrapped/wrapped-experience";
import { WrappedUpload } from "@/components/wrapped/wrapped-upload";
import {
  computeStats,
  filterMessagesByYear,
  getAvailableYears,
  parseExport,
  type RawConversation,
  type WrappedStats,
} from "@/lib/wrapped";

export default function WrappedPage() {
  const [stats, setStats] = React.useState<WrappedStats | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = React.useState("");

  const loadingMessages = [
    "Crunching your conversations...",
    "Counting late-night coding sessions...",
    "Analyzing your curiosity patterns...",
    "Measuring your productivity vs procrastination...",
    "Finding your peak overthinking hours...",
    "Discovering your favorite topics...",
  ];

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);

    // Cycle through loading messages
    let messageIndex = 0;
    setLoadingMessage(loadingMessages[0]);
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % loadingMessages.length;
      setLoadingMessage(loadingMessages[messageIndex]);
    }, 2000);

    try {
      // Read file content client-side
      const text = await file.text();
      let exportData: RawConversation[];

      try {
        exportData = JSON.parse(text);
      } catch {
        throw new Error("Invalid JSON file. Please upload a valid ChatGPT export.");
      }

      // Validate it's an array of conversations
      if (!Array.isArray(exportData)) {
        throw new Error("Invalid ChatGPT export format. Expected an array of conversations.");
      }

      // Parse all messages
      const allMessages = parseExport(exportData);

      if (allMessages.length === 0) {
        throw new Error("No messages found in the export.");
      }

      // Get available years and use the most recent
      const availableYears = getAvailableYears(allMessages);
      const targetYear = availableYears[0] ?? new Date().getFullYear();

      // Filter by year and compute stats
      const filteredMessages = filterMessagesByYear(allMessages, targetYear);
      const computedStats = computeStats(filteredMessages);

      setStats(computedStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      clearInterval(messageInterval);
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setStats(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence mode="wait">
        {!stats ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen"
          >
            {isLoading ? (
              <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 px-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Upload className="size-16 text-white" />
                </motion.div>
                <motion.p
                  key={loadingMessage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-xl font-medium text-white"
                >
                  {loadingMessage}
                </motion.p>
              </div>
            ) : (
              <WrappedUpload onUpload={handleFileUpload} error={error} />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="experience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <WrappedExperience stats={stats} onReset={handleReset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
