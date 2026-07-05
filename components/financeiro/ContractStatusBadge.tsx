import { Badge } from "@/components/ui/badge";
import { CONTRACT_STATUS_LABEL, CONTRACT_STATUS_VARIANT } from "@/lib/constants";
import { ContractStatus } from "@/lib/types";

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  return <Badge variant={CONTRACT_STATUS_VARIANT[status]}>{CONTRACT_STATUS_LABEL[status]}</Badge>;
}
