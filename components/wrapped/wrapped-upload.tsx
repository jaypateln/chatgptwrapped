'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Lock, Upload, X } from 'lucide-react';
import Image from 'next/image';

import { cn } from '@/lib/utils';

interface WrappedUploadProps {
  onUpload: (file: File) => void;
  error: string | null;
}

export function WrappedUpload({ onUpload, error }: WrappedUploadProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.json')) {
      onUpload(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md text-center"
      >
        <h1 className="mb-2 text-4xl font-bold text-white">ChatGPT Wrapped</h1>
        <p className="mb-8 text-white/50">Your year with AI, visualized.</p>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'cursor-pointer rounded-2xl border-2 border-dashed p-10 transition-all duration-200',
            isDragging
              ? 'border-white/50 bg-white/10'
              : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10'
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-white/10 p-4">
              <Upload className="size-8 text-white/70" />
            </div>
            <div>
              <p className="font-medium text-white">
                Drop conversations.json here
              </p>
              <p className="mt-1 text-sm text-white/50">or click to browse</p>
            </div>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center justify-center gap-2 text-red-400"
          >
            <AlertCircle className="size-4" />
            <span className="text-sm">{error}</span>
          </motion.div>
        )}

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/30">
          <Lock className="size-3" />
          <span>100% private. Nothing leaves your browser.</span>
        </div>

        {/* How to get your data */}
        <div className="mt-8">
          <p className="mb-4 text-sm font-medium text-white/50">How to get your data</p>
          <div className="grid grid-cols-2 gap-4">
            {/* Step 1 */}
            <button
              onClick={() => setSelectedImage('/1.png')}
              className="group rounded-xl border border-white/10 bg-white/5 p-3 text-left transition-all hover:border-white/20 hover:bg-white/10"
            >
              <div className="relative mb-2 aspect-video overflow-hidden rounded-lg bg-black/20">
                <Image
                  src="/1.png"
                  alt="Export data from ChatGPT"
                  fill
                  className="object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <p className="text-xs font-medium text-white/70">
                <span className="text-cyan-400">1.</span> Export your data from ChatGPT settings & download from email
              </p>
            </button>

            {/* Step 2 */}
            <button
              onClick={() => setSelectedImage('/2.png')}
              className="group rounded-xl border border-white/10 bg-white/5 p-3 text-left transition-all hover:border-white/20 hover:bg-white/10"
            >
              <div className="relative mb-2 aspect-video overflow-hidden rounded-lg bg-black/20">
                <Image
                  src="/2.png"
                  alt="Upload conversations.json"
                  fill
                  className="object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <p className="text-xs font-medium text-white/70">
                <span className="text-cyan-400">2.</span> Unzip the folder & upload conversations.json
              </p>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-h-[90vh] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -right-2 -top-2 z-10 flex size-8 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform hover:scale-110"
              >
                <X className="size-5" />
              </button>
              <Image
                src={selectedImage}
                alt="Instructions"
                width={1200}
                height={800}
                className="rounded-xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <a
        href="https://x.com/jaypatel1_"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-4 text-xs text-white/20 transition-colors hover:text-white/40"
      >
        by @jaypatel1_
      </a>
    </div>
  );
}
