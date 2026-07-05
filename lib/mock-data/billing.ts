import { clients } from "@/lib/mock-data/clients";
import { contracts } from "@/lib/mock-data/contracts";
import { currentReferenceMonth, generateBillingRecords } from "@/lib/billing";
import { BillingReminderLog, ClientBillingRecord } from "@/lib/types";

export const billingRecords: ClientBillingRecord[] = generateBillingRecords(contracts, clients, currentReferenceMonth());

export const billingReminderLogs: BillingReminderLog[] = [];
