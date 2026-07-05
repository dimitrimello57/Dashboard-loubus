"use client";

import { useMemo } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { can } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { userById } from "@/lib/mock-data/users";
import { RegisterPaymentDialog } from "./RegisterPaymentDialog";
import { PaymentReceiptPreview } from "./PaymentReceiptPreview";

export function TeamPaymentsTable() {
  const { teamPayments, paymentReceipts } = useData();
  const { currentUser } = useAuth();
  const canManage = Boolean(currentUser && can(currentUser.role, "view_financeiro_geral"));

  const sorted = useMemo(() => [...teamPayments].sort((a, b) => b.paymentDate.localeCompare(a.paymentDate)), [teamPayments]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-xs text-muted-foreground">{sorted.length} pagamentos registrados</span>
        {canManage && <RegisterPaymentDialog />}
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Membro</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Mês de referência</TableHead>
              <TableHead>Data do pagamento</TableHead>
              <TableHead>Observações</TableHead>
              <TableHead>Comprovante</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((payment) => {
              const user = userById(payment.userId);
              const receipt = paymentReceipts.find((r) => r.teamPaymentId === payment.id);
              return (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{user?.name ?? "—"}</TableCell>
                  <TableCell>R$ {payment.amount.toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-muted-foreground">{payment.referenceMonth}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(payment.paymentDate)}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-muted-foreground">{payment.notes ?? "—"}</TableCell>
                  <TableCell>
                    <PaymentReceiptPreview receipt={receipt} />
                  </TableCell>
                </TableRow>
              );
            })}
            {sorted.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum pagamento registrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
