"use client";

import { useState } from "react";
import { Send, Link as LinkIcon } from "lucide-react";
import { Task } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/avatar";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { commentsForTask } from "@/lib/mock-data/comments-log";
import { userById } from "@/lib/mock-data/users";
import { formatDateTime, isValidDeliveryLink } from "@/lib/utils";

export function AtividadeTab({ task }: { task: Task }) {
  const { comments, updateTask, moveTaskStatus, addComment } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [message, setMessage] = useState("");
  const [linkDraft, setLinkDraft] = useState(task.deliveryLink ?? "");

  if (!currentUser) return null;

  const taskComments = [...commentsForTask(task.id), ...comments.filter((c) => c.taskId === task.id)].filter(
    (c, i, arr) => arr.findIndex((x) => x.id === c.id) === i
  );

  const saveLink = () => {
    if (!isValidDeliveryLink(linkDraft)) {
      showToast("Informe um link válido (Google Drive, Canva, Figma ou outro repositório autorizado).", "error");
      return;
    }
    updateTask(task.id, { deliveryLink: linkDraft }, currentUser.id);
    showToast("Link de entrega salvo.", "success");
  };

  const runAction = (action: () => void) => () => action();

  const requestReview = () =>
    runAction(() => {
      const check = moveTaskStatus(task.id, "revisao_interna", currentUser.id);
      if (!check.allowed && check.message) showToast(check.message, "error");
      else showToast("Revisão interna solicitada.", "success");
    })();

  const requestChange = () =>
    runAction(() => {
      moveTaskStatus(task.id, "alteracao", currentUser.id);
      showToast("Alteração solicitada.", "info");
    })();

  const approveInternally = () =>
    runAction(() => {
      const check = moveTaskStatus(task.id, "aguardando_cliente", currentUser.id);
      if (!check.allowed && check.message) showToast(check.message, "error");
      else showToast("Aprovada internamente — enviada para o cliente.", "success");
    })();

  const markDone = () =>
    runAction(() => {
      moveTaskStatus(task.id, "concluido", currentUser.id);
      showToast("Tarefa concluída.", "success");
    })();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label className="flex items-center gap-1.5">
          <LinkIcon className="h-3.5 w-3.5" /> Link da entrega
        </Label>
        <div className="flex gap-1.5">
          <Input
            value={linkDraft}
            onChange={(e) => setLinkDraft(e.target.value)}
            placeholder="https://drive.google.com/... ou canva.com/... ou figma.com/..."
          />
          <Button type="button" variant="outline" onClick={saveLink}>
            Salvar
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={requestReview}>
          Solicitar Revisão
        </Button>
        <Button size="sm" variant="outline" onClick={requestChange}>
          Solicitar Alteração
        </Button>
        <Button size="sm" variant="outline" onClick={approveInternally}>
          Aprovar Internamente
        </Button>
        <Button size="sm" onClick={markDone}>
          Marcar como Concluído
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <Label>Comentários</Label>
        <div className="flex flex-col gap-3">
          {taskComments.length === 0 && <p className="text-sm text-muted-foreground">Nenhum comentário ainda.</p>}
          {taskComments.map((c) => {
            const user = userById(c.userId);
            return (
              <div key={c.id} className="flex gap-2.5">
                <UserAvatar name={user?.name ?? "?"} color={user?.avatarColor} className="mt-0.5 h-7 w-7" />
                <div className="flex min-w-0 flex-1 flex-col rounded-md border border-border p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">{user?.name}</span>
                    <span className="text-[11px] text-muted-foreground">{formatDateTime(c.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm">{c.message}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2">
          <Textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escreva um comentário..."
          />
          <Button
            type="button"
            size="icon"
            onClick={() => {
              if (!message.trim()) return;
              addComment(task.id, currentUser.id, message.trim());
              setMessage("");
            }}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
