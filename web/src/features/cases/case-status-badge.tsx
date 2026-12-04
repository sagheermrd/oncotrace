
import { Badge } from "@/components/ui/badge";
import type { ResearchCaseStatus } from "./types";

export function CaseStatusBadge({ status }: { status: ResearchCaseStatus }) {
  if (status === "ACTIVE") {
    return <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">Active</Badge>;
  }
  return <Badge variant="secondary">Archived</Badge>;
}
