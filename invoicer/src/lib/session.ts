import { Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { redirect } from "next/navigation";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/en/login");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  if (session.user?.role !== Role.ADMIN) {
    throw new Error("Forbidden");
  }
  return session;
}
