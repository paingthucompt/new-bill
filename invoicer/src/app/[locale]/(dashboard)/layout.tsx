import { AppShell } from "@/components/layout/app-shell";
import { requireAuth } from "@/lib/session";
import type { ReactNode } from "react";

type DashboardLayoutProps = {
  children: ReactNode;
  params: { locale: string };
};

export default async function DashboardLayout({
  children,
  params,
}: DashboardLayoutProps) {
  const session = await requireAuth();

  return (
    <AppShell user={session.user!} locale={params.locale}>
      {children}
    </AppShell>
  );
}
