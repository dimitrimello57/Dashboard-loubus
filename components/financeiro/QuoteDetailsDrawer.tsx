"use client";

import { useState } from "react";
import { FileCheck2, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { can } from "@/lib/permissions";
import { COMPLEXITY_LABEL, URGENCY_LABEL } from "@/lib/constants";
import { userById } from "@/lib/mock-data/users";
import { formatDateTime } from "@/lib/utils";
import { ServiceQuote } from "@/lib/types";
import { QuoteStatusBadge } from "./QuoteStatusBadge";

function money(n: number) {
  return `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function QuoteDetailsDrawer({ quote, onClose }: { quote: ServiceQuote | null; onClose: () => void }) {
  const { clients, contractTemplates, updateQuoteStatus, convertQuoteToContract } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [templateId, setTemplateId] = useState(contractTemplates[0]?.id ?? "");
  const canManage = Boolean(currentUser && can(currentUser.role, "manage_commercial"));
  const showCosts = Boolean(currentUser && can(currentUser.role, "view_internal_costs"));

  const client = quote ? clients.find((c) => c.id === quote.clientId) : undefined;
  const creator = quote ? userById(quote.createdBy) : undefined;

  const convert = () => {
    if (!quote || !currentUser || !templateId) return;
    const contract = convertQuoteToContract(quote.id, templateId, currentUser.id);
    if (contract) {
      showToast(`Contrato gerado para ${client?.name}. Continue na aba Contratos.`, "success");
      onClose();
    }
  };

  return (
    <Sheet open={Boolean(quote)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        {quote && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <SheetTitle>Orçamento — {client?.name ?? "—"}</SheetTitle>
                <QuoteStatusBadge status={quote.status} />
              </div>
              <SheetDescription>
                Criado por {creator?.name ?? "—"} em {formatDateTime(quote.createdAt)}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-6">
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-medium text-muted-foreground">Itens</p>
                {quote.items.map((item) => (
                  <div key={item.serviceId} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
                    <span>{item.serviceName}</span>
                    <span className="text-muted-foreground">x{item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-y-1.5 text-sm">
                <span className="text-muted-foreground">Complexidade</span>
                <span>{COMPLEXITY_LABEL[quote.complexity]}</span>
                <span className="text-muted-foreground">Urgência</span>
                <span>{URGENCY_LABEL[quote.urgency]}</span>
              </div>

              {showCosts ? (
                <div className="flex flex-col gap-1 rounded-md border border-border p-3 text-sm">
                  <Row label="Custo base" value={money(quote.baseCost)} />
                  <Row label="Após complexidade" value={money(quote.costAfterComplexity)} />
                  <Row label="Após urgência" value={money(quote.costAfterUrgency)} />
                  <Row label={`Com margem (${quote.desiredMargin}%)`} value={money(quote.costWithMargin)} />
                  <Row label={`Após desconto (${quote.discount}%)`} value={money(quote.finalPrice)} bold />
                </div>
              ) : (
                <div className="rounded-md border border-border p-3">
                  <p className="text-xs text-muted-foreground">Valor final</p>
                  <p className="text-xl font-semibold">{money(quote.finalPrice)}</p>
                </div>
              )}

              {canManage && (
                <div className="flex flex-col gap-2 border-t border-border pt-3">
                  {quote.status === "rascunho" && (
                    <Button
                      size="sm"
                      onClick={() => {
                        updateQuoteStatus(quote.id, "enviado");
                        showToast("Orçamento marcado como enviado.", "success");
                      }}
                    >
                      <Send className="h-3.5 w-3.5" />
                      Marcar como enviado
                    </Button>
                  )}
                  {quote.status === "enviado" && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateQuoteStatus(quote.id, "aprovado")}>
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Aprovar
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateQuoteStatus(quote.id, "recusado")}>
                        <ThumbsDown className="h-3.5 w-3.5" />
                        Recusar
                      </Button>
                    </div>
                  )}
                  {quote.status === "aprovado" && (
                    <div className="flex items-end gap-2">
                      <div className="flex flex-1 flex-col gap-1.5">
                        <Select value={templateId} onValueChange={setTemplateId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Modelo de contrato..." />
                          </SelectTrigger>
                          <SelectContent>
                            {contractTemplates.map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                {t.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button size="sm" onClick={convert} disabled={!templateId}>
                        <FileCheck2 className="h-3.5 w-3.5" />
                        Converter em contrato
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "border-t border-border pt-1.5 font-semibold" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span className={bold ? "text-foreground" : ""}>{value}</span>
    </div>
  );
}
