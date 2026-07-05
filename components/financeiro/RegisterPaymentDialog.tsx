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
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { currentReferenceMonth } from "@/lib/billing";

const schema = z.object({
  userId: z.string().min(1, "Selecione um membro"),
  amount: z.coerce.number().min(0.01, "Informe um valor"),
  referenceMonth: z.string().min(1, "Obrigatório"),
  paymentDate: z.string().min(1, "Obrigatório"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPaymentDialog() {
  const [open, setOpen] = useState(false);
  const { users, registerTeamPayment } = useData();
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
    defaultValues: {
      userId: "",
      amount: 0,
      referenceMonth: currentReferenceMonth(),
      paymentDate: new Date().toISOString().slice(0, 10),
      notes: "",
    },
  });

  const payableUsers = users.filter((u) => u.role !== "admin");

  const onSubmit = (values: FormValues) => {
    if (!currentUser) return;
    registerTeamPayment({ ...values, createdBy: currentUser.id });
    showToast("Pagamento registrado. Lançado como saída no Caixa.", "success");
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-3.5 w-3.5" />
          Registrar pagamento
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar pagamento da equipe</DialogTitle>
          <DialogDescription>Gera automaticamente uma saída correspondente no Caixa.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Membro da equipe</Label>
            <Controller
              control={control}
              name="userId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {payableUsers.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.userId && <span className="text-xs text-destructive">{errors.userId.message}</span>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pay-amount">Valor (R$)</Label>
              <Input id="pay-amount" type="number" step="0.01" min={0} {...register("amount")} />
              {errors.amount && <span className="text-xs text-destructive">{errors.amount.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pay-month">Mês de referência</Label>
              <Input id="pay-month" placeholder="2026-07" {...register("referenceMonth")} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pay-date">Data do pagamento</Label>
            <Input id="pay-date" type="date" {...register("paymentDate")} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pay-notes">Observações</Label>
            <Textarea id="pay-notes" rows={2} {...register("notes")} />
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Registrar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
