import * as React from 'react';
import { type Metadata } from 'next';

import { createTitle } from '@/lib/utils';

export const metadata: Metadata = {
  title: createTitle('ChatGPT Wrapped'),
  description:
    'Upload your ChatGPT export and discover beautiful insights about your prompts, habits, and conversations.'
};

export default function WrappedLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
