"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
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

const schema = z.object({
  name: z.string().min(2, "Informe o nome fantasia"),
  legalName: z.string().optional(),
  cnpj: z.string().optional(),
  segment: z.string().min(2, "Informe o segmento"),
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

export function NewClientModal() {
  const [open, setOpen] = useState(false);
  const [communicationGuidelines, setCommunicationGuidelines] = useState<string[]>([]);
  const [visualGuidelines, setVisualGuidelines] = useState<string[]>([]);
  const [deliveryFormats, setDeliveryFormats] = useState<string[]>([]);
  const { users, createClient } = useData();
  const { showToast } = useToast();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const resetAll = () => {
    reset({});
    setCommunicationGuidelines([]);
    setVisualGuidelines([]);
    setDeliveryFormats([]);
  };

  const onSubmit = (values: FormValues) => {
    const created = createClient({
      ...values,
      communicationGuidelines,
      visualGuidelines,
      deliveryFormats,
    });
    showToast(`Cliente ${created.name} cadastrado com sucesso.`, "success");
    setOpen(false);
    resetAll();
    router.push(`/crm/${created.id}`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) resetAll();
      }}
    >
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Novo Cliente
      </Button>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto scrollbar-thin">
        <DialogHeader>
          <DialogTitle>Novo cliente</DialogTitle>
          <DialogDescription>Cadastro completo fica disponível na Fase 2 (edição, contratos anexados). Aqui você registra os dados essenciais para já começar a criar campanhas e tarefas para este cliente.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Nome fantasia</Label>
              <Input id="name" placeholder="Ex.: Nover Invest" {...register("name")} />
              {errors.name && <span className="text-xs text-destructive">{errors.name.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="legalName">Razão social</Label>
              <Input id="legalName" {...register("legalName")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input id="cnpj" placeholder="00.000.000/0001-00" {...register("cnpj")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="segment">Segmento</Label>
              <Input id="segment" placeholder="Ex.: Investimentos, Odontologia..." {...register("segment")} />
              {errors.segment && <span className="text-xs text-destructive">{errors.segment.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="decisionMaker">Decisor</Label>
              <Input id="decisionMaker" {...register("decisionMaker")} />
              {errors.decisionMaker && <span className="text-xs text-destructive">{errors.decisionMaker.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && <span className="text-xs text-destructive">{errors.email.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <Input id="whatsapp" placeholder="(11) 90000-0000" {...register("whatsapp")} />
              {errors.whatsapp && <span className="text-xs text-destructive">{errors.whatsapp.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="city">Cidade</Label>
              <Input id="city" {...register("city")} />
              {errors.city && <span className="text-xs text-destructive">{errors.city.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="state">UF</Label>
              <Input id="state" maxLength={2} placeholder="SP" {...register("state")} />
              {errors.state && <span className="text-xs text-destructive">{errors.state.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="monthlyFee">Fee mensal (R$)</Label>
              <Input id="monthlyFee" type="number" step="0.01" min={0} {...register("monthlyFee")} />
              {errors.monthlyFee && <span className="text-xs text-destructive">{errors.monthlyFee.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="billingDay">Dia de faturamento</Label>
              <Input id="billingDay" type="number" min={1} max={31} {...register("billingDay")} />
              {errors.billingDay && <span className="text-xs text-destructive">{errors.billingDay.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contractStartDate">Início do contrato</Label>
              <Input id="contractStartDate" type="date" {...register("contractStartDate")} />
              {errors.contractStartDate && <span className="text-xs text-destructive">{errors.contractStartDate.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contractEndDate">Vencimento do contrato</Label>
              <Input id="contractEndDate" type="date" {...register("contractEndDate")} />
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
              <Label htmlFor="driveUrl">Link do Google Drive</Label>
              <Input id="driveUrl" placeholder="https://drive.google.com/drive/folders/..." {...register("driveUrl")} />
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
            <Button type="submit">Cadastrar cliente</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
