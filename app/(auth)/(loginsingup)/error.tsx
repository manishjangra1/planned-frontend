'use client';

import { useEffect } from 'react';

export default function LoginSignupError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Login/Signup error:', error);
  }, [error]);

  return (
    <div>
      <h2>Authentication Error</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}