"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, FileText } from "lucide-react";
import { Client } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { userById } from "@/lib/mock-data/users";
import { projectsByClient } from "@/lib/mock-data/projects";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { canManageClient } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { COMMERCIAL_STATUS_LABEL, COMMERCIAL_STATUS_VARIANT, STATUS_LABEL } from "@/lib/constants";
import { EditClientModal } from "./EditClientModal";

export function ClientProfile({ client }: { client: Client }) {
  const router = useRouter();
  const { currentUser } = useAuth();
  const { tasks } = useData();
  const clientTasks = tasks.filter((t) => t.clientId === client.id);
  const openTasks = clientTasks.filter((t) => t.status !== "concluido");
  const doneTasks = clientTasks.filter((t) => t.status === "concluido");
  const projects = projectsByClient(client.id);

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-4">
      {client.isPlaceholder && (
        <Badge variant="warning" className="w-fit">
          Dados de exemplo — diretrizes detalhadas ainda não definidas para este cliente
        </Badge>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold">{client.name}</h1>
        <Badge variant={COMMERCIAL_STATUS_VARIANT[client.commercialStatus]}>
          {COMMERCIAL_STATUS_LABEL[client.commercialStatus]}
        </Badge>
        <span className="text-sm text-muted-foreground">{client.segment}</span>
        {currentUser && canManageClient(currentUser.role) && (
          <div className="ml-auto">
            <EditClientModal client={client} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dados cadastrais</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-y-2 text-sm">
            <Field label="Razão social" value={client.legalName} />
            <Field label="CNPJ" value={client.cnpj} />
            <Field label="Decisor" value={client.decisionMaker} />
            <Field label="E-mail" value={client.email} />
            <Field label="WhatsApp" value={client.whatsapp} />
            <Field label="Cidade/UF" value={`${client.city}/${client.state}`} />
            <Field label="Responsável interno" value={userById(client.internalOwnerId)?.name ?? "—"} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dados do contrato</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-y-2 text-sm">
            <Field label="Fee mensal" value={`R$ ${client.monthlyFee.toLocaleString("pt-BR")}`} />
            <Field label="Dia de faturamento" value={String(client.billingDay)} />
            <Field label="Início do contrato" value={formatDate(client.contractStartDate)} />
            <Field label="Vencimento do contrato" value={formatDate(client.contractEndDate)} />
            {client.rateHistory.length > 0 && (
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Histórico de reajustes</p>
                {client.rateHistory.map((r, i) => (
                  <p key={i} className="text-sm">
                    {formatDate(r.date)}: R$ {r.oldFee.toLocaleString("pt-BR")} → R$ {r.newFee.toLocaleString("pt-BR")}
                  </p>
                ))}
              </div>
            )}
            {client.contractUrl && (
              <a href={client.contractUrl} target="_blank" rel="noreferrer" className="col-span-2 flex items-center gap-1.5 text-sm text-primary hover:underline">
                <FileText className="h-3.5 w-3.5" /> Ver contrato
              </a>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Diretrizes de comunicação</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {client.communicationGuidelines.map((g, i) => (
              <Badge key={i} variant="outline">
                {g}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Diretrizes visuais</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {client.visualGuidelines.map((g, i) => (
              <Badge key={i} variant="outline">
                {g}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Entregas frequentes</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {client.deliveryFormats.map((g, i) => (
              <Badge key={i}>{g}</Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Arquivos e links</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <a href={client.driveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
              <ExternalLink className="h-3.5 w-3.5" /> Pasta do Google Drive
            </a>
            {client.notes && <p className="mt-1 text-muted-foreground">{client.notes}</p>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Projetos e campanhas</CardTitle>
          <CardDescription>
            {openTasks.length} demandas abertas · {doneTasks.length} concluídas
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1.5">
          {projects.map((p) => {
            const projectTasks = clientTasks.filter((t) => t.projectId === p.id);
            return (
              <button
                key={p.id}
                onClick={() => router.push(`/projetos?client=${client.id}`)}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="flex-1 truncate">{p.name}</span>
                <Badge variant={p.status === "ativo" ? "success" : "outline"}>{p.status === "ativo" ? "Ativo" : "Concluído"}</Badge>
                <span className="text-xs text-muted-foreground">{projectTasks.length} tarefas</span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {openTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Demandas abertas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {openTasks.map((t) => (
              <button
                key={t.id}
                onClick={() => router.push(`/projetos?task=${t.id}`)}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
              >
                <span className="font-mono text-xs text-muted-foreground">{t.autoCode}</span>
                <span className="flex-1 truncate">{t.title}</span>
                <Badge variant="outline">{STATUS_LABEL[t.status]}</Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p>{value}</p>
    </div>
  );
}
