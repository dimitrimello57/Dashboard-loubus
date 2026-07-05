"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil } from "lucide-react";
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
import { ListEditor } from "@/components/ui/list-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { useToast } from "@/components/ui/toast";
import { Client } from "@/lib/types";
import { COMMERCIAL_STATUS_LABEL, COMMERCIAL_STATUS_ORDER } from "@/lib/constants";

const schema = z.object({
  name: z.string().min(2, "Informe o nome fantasia"),
  legalName: z.string().optional(),
  cnpj: z.string().optional(),
  segment: z.string().min(2, "Informe o segmento"),
  commercialStatus: z.enum([
    "lead",
    "em_negociacao",
    "proposta_enviada",
    "contrato_gerado",
    "aguardando_assinatura",
    "ativo",
    "pausado",
    "cancelado",
    "em_risco",
  ]),
  decisionMaker: z.string().min(2, "Informe o decisor"),
  email: z.string().email("E-mail inválido"),
  whatsapp: z.string().min(8, "Informe um WhatsApp válido"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().min(2, "UF").max(2, "UF"),
  monthlyFee: z.coerce.number().min(0, "Valor inválido"),
  billingDay: z.coerce.number().min(1, "1-31").max(31, "1-31"),
  contractStartDate: z.string().min(1, "Obrigatório"),
  contractEndDate: z.string().min(1, "Obrigatório"),
  internalOwnerId: z.string().min(1, "Selecione um responsável"),
  driveUrl: z.string().url("Informe uma URL válida do Google Drive"),
});

type FormValues = z.infer<typeof schema>;

export function EditClientModal({ client }: { client: Client }) {
  const [open, setOpen] = useState(false);
  const [communicationGuidelines, setCommunicationGuidelines] = useState<string[]>(client.communicationGuidelines);
  const [visualGuidelines, setVisualGuidelines] = useState<string[]>(client.visualGuidelines);
  const [deliveryFormats, setDeliveryFormats] = useState<string[]>(client.deliveryFormats);
  const { users, updateClient } = useData();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: client.name,
      legalName: client.legalName,
      cnpj: client.cnpj,
      segment: client.segment,
      commercialStatus: client.commercialStatus,
      decisionMaker: client.decisionMaker,
      email: client.email,
      whatsapp: client.whatsapp,
      city: client.city,
      state: client.state,
      monthlyFee: client.monthlyFee,
      billingDay: client.billingDay,
      contractStartDate: client.contractStartDate,
      contractEndDate: client.contractEndDate,
      internalOwnerId: client.internalOwnerId,
      driveUrl: client.driveUrl,
    },
  });

  // Sempre que o modal abrir para um cliente diferente (ou dados mudarem por
  // fora), realinha o formulário com o estado atual em vez do snapshot do mount.
  useEffect(() => {
    if (open) {
      reset({
        name: client.name,
        legalName: client.legalName,
        cnpj: client.cnpj,
        segment: client.segment,
        commercialStatus: client.commercialStatus,
        decisionMaker: client.decisionMaker,
        email: client.email,
        whatsapp: client.whatsapp,
        city: client.city,
        state: client.state,
        monthlyFee: client.monthlyFee,
        billingDay: client.billingDay,
        contractStartDate: client.contractStartDate,
        contractEndDate: client.contractEndDate,
        internalOwnerId: client.internalOwnerId,
        driveUrl: client.driveUrl,
      });
      setCommunicationGuidelines(client.communicationGuidelines);
      setVisualGuidelines(client.visualGuidelines);
      setDeliveryFormats(client.deliveryFormats);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, client.id]);

  const onSubmit = (values: FormValues) => {
    updateClient(client.id, {
      ...values,
      communicationGuidelines,
      visualGuidelines,
      deliveryFormats,
    });
    showToast(`Dados de ${values.name} atualizados.`, "success");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Pencil className="h-3.5 w-3.5" />
        Editar cliente
      </Button>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto scrollbar-thin">
        <DialogHeader>
          <DialogTitle>Editar cliente</DialogTitle>
          <DialogDescription>Atualize os dados cadastrais, contrato, status e diretrizes de {client.name}.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-name">Nome fantasia</Label>
              <Input id="edit-name" {...register("name")} />
              {errors.name && <span className="text-xs text-destructive">{errors.name.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-legalName">Razão social</Label>
              <Input id="edit-legalName" {...register("legalName")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-cnpj">CNPJ</Label>
              <Input id="edit-cnpj" {...register("cnpj")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-segment">Segmento</Label>
              <Input id="edit-segment" {...register("segment")} />
              {errors.segment && <span className="text-xs text-destructive">{errors.segment.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Status do cliente</Label>
              <Controller
                control={control}
                name="commercialStatus"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COMMERCIAL_STATUS_ORDER.map((status) => (
                        <SelectItem key={status} value={status}>
                          {COMMERCIAL_STATUS_LABEL[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-decisionMaker">Decisor</Label>
              <Input id="edit-decisionMaker" {...register("decisionMaker")} />
              {errors.decisionMaker && <span className="text-xs text-destructive">{errors.decisionMaker.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-email">E-mail</Label>
              <Input id="edit-email" type="email" {...register("email")} />
              {errors.email && <span className="text-xs text-destructive">{errors.email.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-whatsapp">WhatsApp</Label>
              <Input id="edit-whatsapp" {...register("whatsapp")} />
              {errors.whatsapp && <span className="text-xs text-destructive">{errors.whatsapp.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-city">Cidade</Label>
              <Input id="edit-city" {...register("city")} />
              {errors.city && <span className="text-xs text-destructive">{errors.city.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-state">UF</Label>
              <Input id="edit-state" maxLength={2} {...register("state")} />
              {errors.state && <span className="text-xs text-destructive">{errors.state.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-monthlyFee">Fee mensal (R$)</Label>
              <Input id="edit-monthlyFee" type="number" step="0.01" min={0} {...register("monthlyFee")} />
              {errors.monthlyFee && <span className="text-xs text-destructive">{errors.monthlyFee.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-billingDay">Dia de faturamento</Label>
              <Input id="edit-billingDay" type="number" min={1} max={31} {...register("billingDay")} />
              {errors.billingDay && <span className="text-xs text-destructive">{errors.billingDay.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-contractStartDate">Início do contrato</Label>
              <Input id="edit-contractStartDate" type="date" {...register("contractStartDate")} />
              {errors.contractStartDate && <span className="text-xs text-destructive">{errors.contractStartDate.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-contractEndDate">Vencimento do contrato</Label>
              <Input id="edit-contractEndDate" type="date" {...register("contractEndDate")} />
              {errors.contractEndDate && <span className="text-xs text-destructive">{errors.contractEndDate.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Responsável interno</Label>
              <Controller
                control={control}
                name="internalOwnerId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.internalOwnerId && <span className="text-xs text-destructive">{errors.internalOwnerId.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-driveUrl">Link do Google Drive</Label>
              <Input id="edit-driveUrl" {...register("driveUrl")} />
              {errors.driveUrl && <span className="text-xs text-destructive">{errors.driveUrl.message}</span>}
            </div>
          </div>

          <ListEditor
            label="Diretrizes de comunicação"
            placeholder="Ex.: Sem emojis, linguagem direta..."
            values={communicationGuidelines}
            onChange={setCommunicationGuidelines}
          />
          <ListEditor
            label="Diretrizes visuais"
            placeholder="Ex.: Premium, minimalista..."
            values={visualGuidelines}
            onChange={setVisualGuidelines}
          />
          <ListEditor
            label="Entregas frequentes"
            placeholder="Ex.: Carrossel, Story..."
            values={deliveryFormats}
            onChange={setDeliveryFormats}
          />

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Salvar alterações</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
