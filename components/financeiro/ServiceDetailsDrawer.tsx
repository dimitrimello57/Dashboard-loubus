"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/store/auth-context";
import { useData } from "@/lib/store/data-context";
import { can } from "@/lib/permissions";
import { SERVICE_CATEGORY_LABEL } from "@/lib/constants";
import { serviceUnitBaseCost } from "@/lib/pricing";
import { Service } from "@/lib/types";
import { ServiceForm } from "./ServiceForm";

export function ServiceDetailsDrawer({ service, onClose }: { service: Service | null; onClose: () => void }) {
  const { currentUser } = useAuth();
  const { toggleServiceActive } = useData();
  const showCosts = Boolean(currentUser && can(currentUser.role, "view_internal_costs"));
  const canManage = Boolean(currentUser && can(currentUser.role, "manage_commercial"));

  return (
    <Sheet open={Boolean(service)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        {service && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <SheetTitle>{service.name}</SheetTitle>
                <Badge variant={service.active ? "success" : "default"}>{service.active ? "Ativo" : "Inativo"}</Badge>
              </div>
              <SheetDescription>{SERVICE_CATEGORY_LABEL[service.category]}</SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-6">
              {service.description && <p className="text-sm text-muted-foreground">{service.description}</p>}

              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-muted-foreground">Horas estimadas</span>
                <span>{service.estimatedHours}h</span>
                {showCosts && (
                  <>
                    <span className="text-muted-foreground">Custo/hora</span>
                    <span>R$ {service.internalHourlyCost.toLocaleString("pt-BR")}</span>
                    <span className="text-muted-foreground">Custo de ferramentas</span>
                    <span>R$ {service.toolCost.toLocaleString("pt-BR")}</span>
                    <span className="text-muted-foreground">Custo de IA</span>
                    <span>R$ {service.aiCost.toLocaleString("pt-BR")}</span>
                    <span className="text-muted-foreground">Custo de freelancer</span>
                    <span>R$ {service.freelancerCost.toLocaleString("pt-BR")}</span>
                    <span className="text-muted-foreground">Custo base total (unidade)</span>
                    <span className="font-medium">R$ {serviceUnitBaseCost(service).toLocaleString("pt-BR")}</span>
                  </>
                )}
                <span className="text-muted-foreground">Preço sugerido</span>
                <span className="font-medium">R$ {service.suggestedPrice.toLocaleString("pt-BR")}</span>
              </div>

              {canManage && (
                <div className="flex gap-2">
                  <ServiceForm service={service} />
                  <Button size="sm" variant="outline" onClick={() => toggleServiceActive(service.id)}>
                    {service.active ? "Inativar" : "Reativar"}
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
