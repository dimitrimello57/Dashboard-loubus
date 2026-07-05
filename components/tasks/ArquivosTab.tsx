"use client";

import { useState } from "react";
import { Paperclip, Plus, ExternalLink } from "lucide-react";
import { Task } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { formatDateTime, isValidDeliveryLink } from "@/lib/utils";
import { userById } from "@/lib/mock-data/users";

export function ArquivosTab({ task }: { task: Task }) {
  const { addAttachment } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  if (!currentUser) return null;
  const attachments = task.attachments ?? [];

  const add = () => {
    if (!name.trim() || !isValidDeliveryLink(url)) {
      showToast("Informe um nome e um link válido para o anexo.", "error");
      return;
    }
    addAttachment(task.id, currentUser.id, name.trim(), url.trim());
    setName("");
    setUrl("");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>Anexar arquivo (Drive, Canva, Figma ou outro link)</Label>
        <div className="flex gap-1.5">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do arquivo" className="max-w-[40%]" />
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
          <Button type="button" variant="outline" size="icon" onClick={add}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {attachments.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">Nenhum arquivo anexado ainda.</p>
        )}
        {attachments.map((a) => {
          const user = userById(a.addedBy);
          return (
            <a
              key={a.id}
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-md border border-border px-3 py-2.5 text-sm hover:bg-muted"
            >
              <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{a.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  Adicionado por {user?.name} em {formatDateTime(a.createdAt)}
                </span>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
