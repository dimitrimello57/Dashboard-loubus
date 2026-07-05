import { PaymentReceipt, TeamPayment } from "@/lib/types";

const previousReferenceMonth = "2026-06";

export const teamPayments: TeamPayment[] = [
  {
    id: "pay-thiago-2026-06",
    userId: "u-thiago",
    amount: 6800,
    referenceMonth: previousReferenceMonth,
    paymentDate: "2026-06-30",
    createdBy: "u-rodrigo",
    createdAt: "2026-06-30T15:00:00.000Z",
  },
  {
    id: "pay-marina-2026-06",
    userId: "u-marina",
    amount: 4900,
    referenceMonth: previousReferenceMonth,
    paymentDate: "2026-06-30",
    createdBy: "u-rodrigo",
    createdAt: "2026-06-30T15:00:00.000Z",
  },
  {
    id: "pay-pedro-2026-06",
    userId: "u-pedro",
    amount: 4700,
    referenceMonth: previousReferenceMonth,
    paymentDate: "2026-06-30",
    createdBy: "u-rodrigo",
    createdAt: "2026-06-30T15:00:00.000Z",
  },
  {
    id: "pay-juliana-2026-06",
    userId: "u-juliana",
    amount: 4500,
    referenceMonth: previousReferenceMonth,
    paymentDate: "2026-06-30",
    notes: "Inclui bônus por entrega antecipada da newsletter Nover Invest.",
    createdBy: "u-rodrigo",
    createdAt: "2026-06-30T15:00:00.000Z",
  },
];

export const paymentReceipts: PaymentReceipt[] = [
  {
    id: "receipt-thiago-2026-06",
    teamPaymentId: "pay-thiago-2026-06",
    fileUrl: "https://drive.google.com/file/d/recibo-thiago-2026-06",
    createdAt: "2026-06-30T15:05:00.000Z",
  },
];
