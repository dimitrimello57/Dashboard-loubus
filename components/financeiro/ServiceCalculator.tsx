"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { COMPLEXITY_LABEL, URGENCY_LABEL } from "@/lib/constants";
import { buildQuoteCalculation, serviceUnitBaseCost } from "@/lib/pricing";
import { ComplexityLevel, UrgencyLevel } from "@/lib/types";
import { SelectedServiceLine, SelectedServicesList } from "./SelectedServicesList";
import { CalculatorResult } from "./CalculatorResult";
import { QuoteSaveDialog } from "./QuoteSaveDialog";

const COMPLEXITY_OPTIONS: ComplexityLevel[] = ["baixa", "media", "alta"];
const URGENCY_OPTIONS: UrgencyLevel[] = ["normal", "urgente", "expresso"];

export function ServiceCalculator() {
  const { services, clients } = useData();
  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const eligibleClients = useMemo(() => clients.filter((c) => c.commercialStatus !== "cancelado"), [clients]);

  const [clientId, setClientId] = useState("");
  const [serviceToAdd, setServiceToAdd] = useState("");
  const [lines, setLines] = useState<SelectedServiceLine[]>([]);
  const [complexity, setComplexity] = useState<ComplexityLevel>("media");
  const [urgency, setUrgency] = useState<UrgencyLevel>("normal");
  const [desiredMargin, setDesiredMargin] = useState(70);
  const [discount, setDiscount] = useState(0);

  const client = eligibleClients.find((c) => c.id === clientId) ?? null;

  const calc = useMemo(() => {
    const items = lines
      .map((line) => {
        const service = activeServices.find((s) => s.id === line.serviceId) ?? services.find((s) => s.id === line.serviceId);
        if (!service) return null;
        return { unitBaseCost: serviceUnitBaseCost(service), quantity: line.quantity };
      })
      .filter((i): i is { unitBaseCost: number; quantity: number } => i !== null);
    return buildQuoteCalculation({ items, complexity, urgency, desiredMargin, discount });
  }, [lines, activeServices, services, complexity, urgency, desiredMargin, discount]);

  const addService = () => {
    if (!serviceToAdd || lines.some((l) => l.serviceId === serviceToAdd)) return;
    setLines((prev) => [...prev, { serviceId: serviceToAdd, quantity: 1 }]);
    setServiceToAdd("");
  };

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-4">
      <div className="flex flex-col gap-1.5">
        <Label>Cliente</Label>
        <Select value={clientId} onValueChange={setClientId}>
          <SelectTrigger className="max-w-sm">
            <SelectValue placeholder="Selecione o cliente..." />
          </SelectTrigger>
          <SelectContent>
            {eligibleClients.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="flex items-end gap-2">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label>Adicionar serviço</Label>
              <Select value={serviceToAdd} onValueChange={setServiceToAdd}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um serviço..." />
                </SelectTrigger>
                <SelectContent>
                  {activeServices
                    .filter((s) => !lines.some((l) => l.serviceId === s.id))
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="button" onClick={addService} disabled={!serviceToAdd}>
              <Plus className="h-4 w-4" />
              Adicionar
            </Button>
          </div>

          <SelectedServicesList
            lines={lines}
            services={services}
            onChangeQuantity={(serviceId, quantity) =>
              setLines((prev) => prev.map((l) => (l.serviceId === serviceId ? { ...l, quantity } : l)))
            }
            onRemove={(serviceId) => setLines((prev) => prev.filter((l) => l.serviceId !== serviceId))}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Complexidade</Label>
              <Select value={complexity} onValueChange={(v) => setComplexity(v as ComplexityLevel)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMPLEXITY_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {COMPLEXITY_LABEL[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Urgência</Label>
              <Select value={urgency} onValueChange={(v) => setUrgency(v as UrgencyLevel)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {URGENCY_OPTIONS.map((u) => (
                    <SelectItem key={u} value={u}>
                      {URGENCY_LABEL[u]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="calc-margin">Margem desejada (%)</Label>
              <Input id="calc-margin" type="number" min={0} value={desiredMargin} onChange={(e) => setDesiredMargin(Number(e.target.value))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="calc-discount">Desconto (%)</Label>
              <Input id="calc-discount" type="number" min={0} max={100} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <CalculatorResult calc={calc} complexity={complexity} urgency={urgency} desiredMargin={desiredMargin} discount={discount} />
          <QuoteSaveDialog
            client={client}
            lines={lines}
            services={services}
            complexity={complexity}
            urgency={urgency}
            desiredMargin={desiredMargin}
            discount={discount}
            onSaved={() => setLines([])}
          />
        </div>
      </div>
    </div>
  );
}
