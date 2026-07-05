import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CashFlowEntry } from "@/lib/types";

export function CashFlowSummary({ entries }: { entries: CashFlowEntry[] }) {
  const entrada = entries.filter((e) => e.type === "entrada");
  const saida = entries.filter((e) => e.type === "saida");
  const sum = (list: CashFlowEntry[]) => list.reduce((s, e) => s + e.amount, 0);
  const realizado = (list: CashFlowEntry[]) => list.filter((e) => e.status === "realizado").reduce((s, e) => s + e.amount, 0);

  const totalEntrada = sum(entrada);
  const totalSaida = sum(saida);
  const saldoPrevisto = totalEntrada - totalSaida;
  const saldoRealizado = realizado(entrada) - realizado(saida);

  const tiles = [
    { label: "Entradas previstas", value: totalEntrada },
    { label: "Entradas realizadas", value: realizado(entrada) },
    { label: "Saídas previstas", value: totalSaida },
    { label: "Saídas realizadas", value: realizado(saida) },
    { label: "Saldo previsto", value: saldoPrevisto },
    { label: "Saldo realizado", value: saldoRealizado },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {tiles.map((tile) => (
        <Card key={tile.label}>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">{tile.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">R$ {tile.value.toLocaleString("pt-BR")}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
