"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AssistantPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="animate-fadeIn p-4 md:p-6 flex items-center justify-center min-h-[40vh]">
      <p className="text-[var(--color-text-secondary)]">Redirecting to dashboard…</p>
    </div>
  );
}
