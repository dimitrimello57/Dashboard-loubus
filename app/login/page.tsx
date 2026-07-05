"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/store/auth-context";
import { users } from "@/lib/mock-data/users";
import { UserAvatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ROLE_LABEL } from "@/lib/constants";

export default function LoginPage() {
  const { currentUser, loading, loginAs } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && currentUser) router.replace("/home");
  }, [loading, currentUser, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-12">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
          L
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Painel Interno Loubus</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Ambiente de demonstração — selecione um usuário para entrar como aquele perfil.
        </p>
      </div>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {users.map((user) => (
          <button key={user.id} onClick={() => loginAs(user.id)} className="text-left">
            <Card className="transition-colors hover:border-primary/50">
              <CardContent className="flex items-center gap-3 p-4">
                <UserAvatar name={user.name} color={user.avatarColor} className="h-10 w-10" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                </div>
                <Badge variant="outline" className="ml-auto shrink-0">
                  {ROLE_LABEL[user.role]}
                </Badge>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
