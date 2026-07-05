"use client";

import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { PRIORITY_LABEL, PRIORITY_ORDER } from "@/lib/constants";
import { useRouter } from "next/navigation";

const schema = z.object({
  title: z.string().min(3, "Informe um título com pelo menos 3 caracteres"),
  clientId: z.string().min(1, "Selecione um cliente"),
  projectId: z.string().min(1, "Selecione uma campanha ou projeto"),
  parentTaskId: z.string().optional(),
  priority: z.enum(["baixa", "media", "alta", "urgente"]),
  deadline: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function NewTaskModal() {
  const [open, setOpen] = useState(false);
  const [showAllClients, setShowAllClients] = useState(false);
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const { clients, projects, users, tasks, createTask } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "media" },
  });

  const clientId = watch("clientId");

  const clientOptions = useMemo(() => {
    if (showAllClients) return clients;
    return clients.filter((c) => c.commercialStatus === "ativo" || c.commercialStatus === "em_risco");
  }, [clients, showAllClients]);

  const projectOptions = useMemo(
    () => projects.filter((p) => p.clientId === clientId),
    [projects, clientId]
  );

  const parentTaskOptions = useMemo(
    () => tasks.filter((t) => t.clientId === clientId && !t.parentTaskId),
    [tasks, clientId]
  );

  const onSubmit = (values: FormValues) => {
    if (!currentUser) return;
    const created = createTask(
      {
        title: values.title,
        clientId: values.clientId,
        projectId: values.projectId,
        parentTaskId: values.parentTaskId || undefined,
        priority: values.priority,
        deadline: values.deadline || undefined,
        description: values.description,
        assigneeIds,
      },
      currentUser.id
    );
    showToast(`Tarefa ${created.autoCode} criada com sucesso.`, "success");
    setOpen(false);
    reset({ priority: "media" });
    setAssigneeIds([]);
    setShowAllClients(false);
    router.push(`/projetos?task=${created.id}`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          reset({ priority: "media" });
          setAssigneeIds([]);
        }
      }}
    >
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Nova Tarefa
      </Button>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova tarefa</DialogTitle>
          <DialogDescription>
            Toda tarefa precisa de um cliente vinculado. O prazo será exigido antes de sair do Backlog.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Título</Label>
            <Input id="title" placeholder="Ex.: Carrossel institucional de julho" {...register("title")} />
            {errors.title && <span className="text-xs text-destructive">{errors.title.message}</span>}
          </div>

          {currentUser?.role === "admin" && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Checkbox checked={showAllClients} onCheckedChange={(c) => setShowAllClients(Boolean(c))} />
              Mostrar todos os clientes (incluindo pausados/cancelados)
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Cliente</Label>
              <Controller
                control={control}
                name="clientId"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(v) => {
                      field.onChange(v);
                      setValue("projectId", "");
                      setValue("parentTaskId", "");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {clientOptions.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.clientId && <span className="text-xs text-destructive">{errors.clientId.message}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Campanha / Projeto</Label>
              <Controller
                control={control}
                name="projectId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={!clientId}>
                    <SelectTrigger>
                      <SelectValue placeholder={clientId ? "Selecione..." : "Escolha um cliente primeiro"} />
                    </SelectTrigger>
                    <SelectContent>
                      {projectOptions.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.projectId && <span className="text-xs text-destructive">{errors.projectId.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Prioridade</Label>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_ORDER.map((p) => (
                        <SelectItem key={p} value={p}>
                          {PRIORITY_LABEL[p]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="deadline">Prazo</Label>
              <Input id="deadline" type="date" {...register("deadline")} />
            </div>
          </div>

          {parentTaskOptions.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <Label>Tarefa mãe (opcional — deixe em branco para tarefa independente)</Label>
              <Controller
                control={control}
                name="parentTaskId"
                render={({ field }) => (
                  <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" ? "" : v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Nenhuma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhuma (tarefa independente)</SelectItem>
                      {parentTaskOptions.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.autoCode} · {t.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label>Responsáveis</Label>
            <div className="flex flex-wrap gap-2 rounded-md border border-border p-2">
              {users.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs"
                >
                  <Checkbox
                    checked={assigneeIds.includes(u.id)}
                    onCheckedChange={(c) =>
                      setAssigneeIds((prev) => (c ? [...prev, u.id] : prev.filter((id) => id !== u.id)))
                    }
                  />
                  {u.name}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Descrição rápida (opcional)</Label>
            <Textarea id="description" rows={2} {...register("description")} />
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Criar tarefa</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
