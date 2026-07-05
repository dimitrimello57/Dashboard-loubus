"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/store/auth-context";
import { canAccessFinanceiro } from "@/lib/permissions";

export function RequireFinanceiroAccess({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const router = useRouter();
  const allowed = Boolean(currentUser && canAccessFinanceiro(currentUser.role));

  useEffect(() => {
    if (currentUser && !allowed) router.replace("/home");
  }, [currentUser, allowed, router]);

  if (!allowed) return null;
  return <>{children}</>;
}
