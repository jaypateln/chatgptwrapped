import { type NextRequest, NextResponse } from 'next/server';

import {
  computeStats,
  filterMessagesByYear,
  getAvailableYears,
  parseExport
} from '@/lib/wrapped';
import type { RawConversation } from '@/lib/wrapped';

export const runtime = 'nodejs';
export const maxDuration = 300; // Allow up to 5 minutes for large files

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const yearParam = formData.get('year') as string | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Check file size (max 500MB)
    if (file.size > 500 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 500MB.' },
        { status: 400 }
      );
    }

    // Read file content
    const text = await file.text();
    let exportData: RawConversation[];

    try {
      exportData = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON file. Please upload a valid ChatGPT export.' },
        { status: 400 }
      );
    }

    // Validate it's an array of conversations
    if (!Array.isArray(exportData)) {
      return NextResponse.json(
        { error: 'Invalid ChatGPT export format. Expected an array of conversations.' },
        { status: 400 }
      );
    }

    // Parse all messages
    const allMessages = parseExport(exportData);

    if (allMessages.length === 0) {
      return NextResponse.json(
        { error: 'No messages found in the export.' },
        { status: 400 }
      );
    }

    // Get available years
    const availableYears = getAvailableYears(allMessages);

    // Filter by year if specified, otherwise use the most recent year
    const targetYear = yearParam
      ? parseInt(yearParam, 10)
      : availableYears[0] ?? new Date().getFullYear();

    const filteredMessages = filterMessagesByYear(allMessages, targetYear);

    // Compute stats
    const stats = computeStats(filteredMessages);

    return NextResponse.json({
      success: true,
      stats,
      availableYears,
      selectedYear: targetYear,
      totalMessagesAllTime: allMessages.length
    });
  } catch (error) {
    console.error('Error processing ChatGPT export:', error);
    return NextResponse.json(
      { error: 'Failed to process file. Please try again.' },
      { status: 500 }
    );
  }
}
