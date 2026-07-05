import { FileText } from "lucide-react";
import { PaymentReceipt } from "@/lib/types";

export function PaymentReceiptPreview({ receipt }: { receipt: PaymentReceipt | undefined }) {
  if (!receipt) return <span className="text-xs text-muted-foreground">Sem comprovante</span>;
  return (
    <a href={receipt.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
      <FileText className="h-3.5 w-3.5" />
      Ver comprovante
    </a>
  );
}
