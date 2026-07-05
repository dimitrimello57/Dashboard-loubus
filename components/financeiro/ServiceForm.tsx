"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil } from "lucide-react";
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
import { can } from "@/lib/permissions";
import { SERVICE_CATEGORY_LABEL } from "@/lib/constants";
import { Service, ServiceCategory } from "@/lib/types";

const CATEGORIES: ServiceCategory[] = ["design", "copywriting", "gestao", "video", "outro"];

const schema = z.object({
  name: z.string().min(2, "Informe o nome do serviço"),
  category: z.enum(["design", "copywriting", "gestao", "video", "outro"]),
  description: z.string().optional(),
  estimatedHours: z.coerce.number().min(0, "Valor inválido"),
  internalHourlyCost: z.coerce.number().min(0, "Valor inválido"),
  toolCost: z.coerce.number().min(0, "Valor inválido"),
  aiCost: z.coerce.number().min(0, "Valor inválido"),
  freelancerCost: z.coerce.number().min(0, "Valor inválido"),
  suggestedPrice: z.coerce.number().min(0, "Valor inválido"),
});

type FormValues = z.infer<typeof schema>;

export function ServiceForm({ service }: { service?: Service }) {
  const [open, setOpen] = useState(false);
  const { createService, updateService } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const showCosts = Boolean(currentUser && can(currentUser.role, "view_internal_costs"));

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: service ?? {
      name: "",
      category: "design",
      description: "",
      estimatedHours: 0,
      internalHourlyCost: 0,
      toolCost: 0,
      aiCost: 0,
      freelancerCost: 0,
      suggestedPrice: 0,
    },
  });

  useEffect(() => {
    if (open && service) reset(service);
  }, [open, service, reset]);

  const onSubmit = (values: FormValues) => {
    if (service) {
      updateService(service.id, values);
      showToast(`Serviço "${values.name}" atualizado.`, "success");
    } else {
      createService(values);
      showToast(`Serviço "${values.name}" criado.`, "success");
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={service ? "outline" : "default"}>
          {service ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {service ? "Editar" : "Novo serviço"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto scrollbar-thin">
        <DialogHeader>
          <DialogTitle>{service ? "Editar serviço" : "Novo serviço"}</DialogTitle>
          <DialogDescription>Serviços cadastrados aqui ficam disponíveis na Calculadora.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-name">Nome</Label>
            <Input id="svc-name" {...register("name")} />
            {errors.name && <span className="text-xs text-destructive">{errors.name.message}</span>}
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
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {SERVICE_CATEGORY_LABEL[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-description">Descrição</Label>
            <Textarea id="svc-description" rows={2} {...register("description")} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-hours">Horas estimadas</Label>
            <Input id="svc-hours" type="number" step="0.5" min={0} {...register("estimatedHours")} />
          </div>

          {showCosts && (
            <div className="grid grid-cols-2 gap-3 rounded-md border border-border p-3">
              <p className="col-span-2 text-xs font-medium text-muted-foreground">Custos internos (não aparecem para o cliente)</p>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="svc-hourly">Custo/hora (R$)</Label>
                <Input id="svc-hourly" type="number" step="0.01" min={0} {...register("internalHourlyCost")} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="svc-tool">Custo de ferramentas (R$)</Label>
                <Input id="svc-tool" type="number" step="0.01" min={0} {...register("toolCost")} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="svc-ai">Custo de IA (R$)</Label>
                <Input id="svc-ai" type="number" step="0.01" min={0} {...register("aiCost")} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="svc-freelancer">Custo de freelancer (R$)</Label>
                <Input id="svc-freelancer" type="number" step="0.01" min={0} {...register("freelancerCost")} />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="svc-suggested">Preço sugerido de tabela (R$)</Label>
            <Input id="svc-suggested" type="number" step="0.01" min={0} {...register("suggestedPrice")} />
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{service ? "Salvar alterações" : "Criar serviço"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
