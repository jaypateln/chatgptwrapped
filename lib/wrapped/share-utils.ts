/**
 * Download an element as a PNG image using html-to-image
 */
export async function downloadElementAsImage(
  element: HTMLElement,
  filename: string = 'wrapped-card.png'
): Promise<void> {
  try {
    const { toPng } = await import('html-to-image');

    const dataUrl = await toPng(element, {
      quality: 1,
      pixelRatio: 2,
      backgroundColor: '#0f172a',
    });

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
  } catch (error) {
    console.error('Failed to download image:', error);
    throw new Error('Failed to generate image. Please try again.');
  }
}

/**
 * Share content using the Web Share API
 */
export async function shareContent(data: {
  title: string;
  text: string;
  url?: string;
}): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share(data);
      return true;
    } catch (error) {
      // User cancelled or share failed
      if ((error as Error).name !== 'AbortError') {
        console.error('Share failed:', error);
      }
      return false;
    }
  }

  // Fallback: Copy to clipboard
  try {
    const shareText = `${data.title}\n\n${data.text}${data.url ? `\n\n${data.url}` : ''}`;
    await navigator.clipboard.writeText(shareText);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generate a shareable text summary of stats
 */
export function generateShareText(stats: {
  totalUserMessages: number;
  totalConversations: number;
  longestStreakDays: number;
  personalityType: string;
  yearAnalyzed: number;
}): string {
  const personality =
    stats.personalityType === 'night-owl'
      ? '🦉 Night Owl'
      : stats.personalityType === 'early-bird'
        ? '🐦 Early Bird'
        : stats.personalityType === 'afternoon-warrior'
          ? '☀️ Afternoon Warrior'
          : '⚡ All-Day Chatter';

  return `My ChatGPT Wrapped ${stats.yearAnalyzed}:

📨 ${stats.totalUserMessages.toLocaleString()} messages sent
💬 ${stats.totalConversations.toLocaleString()} conversations
🔥 ${stats.longestStreakDays} day streak
${personality}

Get your own at:`;
}
