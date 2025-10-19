"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Role } from "@prisma/client";
import { MenuIcon } from "lucide-react";
import { useState } from "react";

type AppShellProps = {
  children: React.ReactNode;
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: Role;
  };
  locale: string;
};

const navItems = [
  { href: "dashboard", key: "dashboard" },
  { href: "clients", key: "clients" },
  { href: "payouts/import", key: "payouts" },
  { href: "rates", key: "rates" },
  { href: "invoices", key: "invoices" }
] as const;

export function AppShell({ children, user, locale }: AppShellProps) {
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const [mobileOpen, setMobileOpen] = useState(false);

  const fullNav = navItems.map((item) => ({
    ...item,
    url: `/${locale}/${item.href}`,
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-4">
          <Link href={`/${locale}/dashboard`} className="text-lg font-semibold">
            Payout Invoicing
          </Link>
          <nav className="hidden items-center gap-4 md:flex">
            {fullNav.map((item) => {
              const active = pathname.startsWith(item.url);
              return (
                <Link
                  key={item.key}
                  href={item.url}
                  className={cn(
                    "text-sm font-medium transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tNav(item.key)}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs md:block">
              <div className="font-medium">{user.name ?? user.email}</div>
              <div className="text-muted-foreground">{user.role}</div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
            >
              {tNav("logout")}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <MenuIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {mobileOpen ? (
          <div className="border-t bg-background md:hidden">
            <nav className="flex flex-col gap-1 p-4">
              {fullNav.map((item) => {
                const active = pathname.startsWith(item.url);
                return (
                  <Link
                    key={item.key}
                    href={item.url}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium",
                      active
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                    onClick={() => setMobileOpen(false)}
                  >
                    {tNav(item.key)}
                  </Link>
                );
              })}
            </nav>
          </div>
        ) : null}
      </header>

      <main className="container mx-auto flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
