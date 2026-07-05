"use client";

import { Topbar } from "@/components/layout/Topbar";
import { useAuth } from "@/lib/store/auth-context";
import { MemberHome } from "@/components/home/MemberHome";
import { AdminHome } from "@/components/home/AdminHome";

export default function HomePage() {
  const { currentUser } = useAuth();
  if (!currentUser) return null;

  return (
    <>
      <Topbar breadcrumbs={[{ label: "Home" }]} />
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
        <h1 className="mb-4 text-lg font-semibold">
          {currentUser.role === "admin" ? "Como está a operação hoje?" : "O que você precisa fazer hoje?"}
        </h1>
        {currentUser.role === "admin" ? <AdminHome /> : <MemberHome />}
      </div>
    </>
  );
}
