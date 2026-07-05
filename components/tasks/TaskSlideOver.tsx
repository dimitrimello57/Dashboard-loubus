"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/lib/store/data-context";
import { clientById } from "@/lib/mock-data/clients";
import { projectById } from "@/lib/mock-data/projects";
import { DetalhesTab } from "./DetalhesTab";
import { BriefingForm } from "./BriefingForm";
import { AtividadeTab } from "./AtividadeTab";
import { ArquivosTab } from "./ArquivosTab";
import { HistoricoTab } from "./HistoricoTab";
import { isBriefingComplete } from "@/lib/business-rules";
import { STATUS_LABEL } from "@/lib/constants";

export function TaskSlideOver({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const { tasks } = useData();
  const task = tasks.find((t) => t.id === taskId);

  const parent = task?.parentTaskId ? tasks.find((t) => t.id === task.parentTaskId) : undefined;
  const subtasks = task ? tasks.filter((t) => t.parentTaskId === task.id) : [];

  return (
    <Sheet open={Boolean(task)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        {task && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{task.autoCode}</span>
                <Badge variant="outline">{STATUS_LABEL[task.status]}</Badge>
                {!isBriefingComplete(task) && <Badge variant="warning">Briefing incompleto</Badge>}
              </div>
              <SheetTitle>{task.title}</SheetTitle>
              <SheetDescription>
                {clientById(task.clientId)?.name} / {projectById(task.projectId)?.name}
                {parent && <> / {parent.title}</>}
              </SheetDescription>
            </SheetHeader>

            <Tabs defaultValue="detalhes" className="flex flex-1 flex-col overflow-hidden">
              <div className="border-b border-border px-6">
                <TabsList>
                  <TabsTrigger value="detalhes">Detalhes</TabsTrigger>
                  <TabsTrigger value="briefing">Briefing</TabsTrigger>
                  <TabsTrigger value="atividade">Atividade e Entregas</TabsTrigger>
                  <TabsTrigger value="arquivos">Arquivos</TabsTrigger>
                  <TabsTrigger value="historico">Histórico</TabsTrigger>
                </TabsList>
              </div>
              <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
                <TabsContent value="detalhes">
                  <DetalhesTab task={task} parent={parent} subtasks={subtasks} />
                </TabsContent>
                <TabsContent value="briefing">
                  <BriefingForm task={task} />
                </TabsContent>
                <TabsContent value="atividade">
                  <AtividadeTab task={task} />
                </TabsContent>
                <TabsContent value="arquivos">
                  <ArquivosTab task={task} />
                </TabsContent>
                <TabsContent value="historico">
                  <HistoricoTab task={task} />
                </TabsContent>
              </div>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
