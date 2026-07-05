"use client";

import { useState } from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  clientId: z.string().min(1, "Selecione um cliente"),
  templateId: z.string().min(1, "Selecione um modelo"),
  monthlyValue: z.coerce.number().min(0, "Valor inválido"),
  billingDay: z.coerce.number().min(1, "1-31").max(31, "1-31"),
  startDate: z.string().min(1, "Obrigatório"),
});

type FormValues = z.infer<typeof schema>;

export function ContractForm() {
  const [open, setOpen] = useState(false);
  const { clients, contractTemplates, createContract } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { clientId: "", templateId: contractTemplates[0]?.id ?? "", monthlyValue: 0, billingDay: 5, startDate: new Date().toISOString().slice(0, 10) },
  });

  const onSubmit = (values: FormValues) => {
    if (!currentUser) return;
    createContract({ ...values, createdBy: currentUser.id });
    showToast("Contrato criado como rascunho.", "success");
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-3.5 w-3.5" />
          Novo contrato
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo contrato</DialogTitle>
          <DialogDescription>
            Cria um contrato diretamente, sem passar por um orçamento (útil para clientes já negociados fora da Calculadora).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Cliente</Label>
            <Controller
              control={control}
              name="clientId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients
                      .filter((c) => c.commercialStatus !== "cancelado")
                      .map((c) => (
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
            <Label>Modelo de contrato</Label>
            <Controller
              control={control}
              name="templateId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {contractTemplates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ctr-value">Valor mensal (R$)</Label>
              <Input id="ctr-value" type="number" step="0.01" min={0} {...register("monthlyValue")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ctr-day">Dia de faturamento</Label>
              <Input id="ctr-day" type="number" min={1} max={31} {...register("billingDay")} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ctr-start">Início do contrato</Label>
            <Input id="ctr-start" type="date" {...register("startDate")} />
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Criar contrato</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
