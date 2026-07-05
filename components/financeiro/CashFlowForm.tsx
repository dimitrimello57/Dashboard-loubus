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
import { CASH_FLOW_CATEGORY_LABEL, CASH_FLOW_TYPE_LABEL } from "@/lib/constants";
import { CashFlowCategory, CashFlowType } from "@/lib/types";

const TYPES: CashFlowType[] = ["entrada", "saida"];
const CATEGORIES: CashFlowCategory[] = ["recorrente", "servico_avulso", "equipe", "ferramentas", "impostos", "freelancer", "outro"];

const schema = z.object({
  type: z.enum(["entrada", "saida"]),
  category: z.enum(["recorrente", "servico_avulso", "equipe", "ferramentas", "impostos", "freelancer", "outro"]),
  amount: z.coerce.number().min(0.01, "Informe um valor"),
  date: z.string().min(1, "Obrigatório"),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function CashFlowForm() {
  const [open, setOpen] = useState(false);
  const { addCashFlowEntry } = useData();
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
    defaultValues: { type: "saida", category: "outro", amount: 0, date: new Date().toISOString().slice(0, 10), description: "" },
  });

  const onSubmit = (values: FormValues) => {
    if (!currentUser) return;
    addCashFlowEntry({ ...values, status: "previsto", createdBy: currentUser.id });
    showToast("Lançamento adicionado ao caixa.", "success");
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-3.5 w-3.5" />
          Novo lançamento
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo lançamento de caixa</DialogTitle>
          <DialogDescription>Entra como &quot;previsto&quot; — marque como realizado quando o valor efetivamente entrar/sair.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Tipo</Label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {CASH_FLOW_TYPE_LABEL[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Categoria</Label>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {CASH_FLOW_CATEGORY_LABEL[c]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cf-amount">Valor (R$)</Label>
              <Input id="cf-amount" type="number" step="0.01" min={0} {...register("amount")} />
              {errors.amount && <span className="text-xs text-destructive">{errors.amount.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cf-date">Data</Label>
              <Input id="cf-date" type="date" {...register("date")} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cf-description">Descrição</Label>
            <Input id="cf-description" {...register("description")} />
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Adicionar lançamento</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
