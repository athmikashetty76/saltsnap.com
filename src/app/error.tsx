'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="empty editorial-empty">
      <div><strong>Content temporarily unavailable.</strong><p>Please try again in a moment.</p></div>
      <button type="button" onClick={reset}>Try again</button>
      <Link href="/">Back to the edit ↗</Link>
    </div>
  );
}
