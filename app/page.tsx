"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/store/auth-context";

export default function RootPage() {
  const router = useRouter();
  const { currentUser, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    router.replace(currentUser ? "/home" : "/login");
  }, [loading, currentUser, router]);

  return null;
}
