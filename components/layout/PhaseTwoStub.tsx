import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function PhaseTwoStub({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Card className="max-w-md">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <Construction className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">
            Módulo planejado para a Fase 2 do painel Loubus, após validação do núcleo operacional.
          </p>
          <ul className="mt-2 flex w-full flex-col gap-1.5 text-left text-sm text-muted-foreground">
            {items.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
