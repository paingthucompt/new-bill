"use client";

import type { Locale } from "@/i18n/config";
import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";

type AppProvidersProps = {
  children: ReactNode;
  locale: Locale;
};

export function AppProviders({ children }: AppProvidersProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
