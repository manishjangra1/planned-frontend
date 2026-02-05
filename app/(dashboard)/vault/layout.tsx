"use client";

import { ReactNode } from "react";

interface VaultLayoutProps {
  children: ReactNode;
}

export default function VaultLayout({ children }: VaultLayoutProps) {
  return <>{children}</>;
}
