import { Badge } from "@/components/ui/badge";
import { QUOTE_STATUS_LABEL, QUOTE_STATUS_VARIANT } from "@/lib/constants";
import { QuoteStatus } from "@/lib/types";

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  return <Badge variant={QUOTE_STATUS_VARIANT[status]}>{QUOTE_STATUS_LABEL[status]}</Badge>;
}
