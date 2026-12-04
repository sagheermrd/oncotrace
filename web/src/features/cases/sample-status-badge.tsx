import { Badge } from "@/components/ui/badge";
import type { ResearchSample } from "./types";

export function SampleStatusBadge({ status }: { status: ResearchSample['status'] }) {
  switch (status) {
    case "PROCESSING":
      return <Badge className="border-amber-200 bg-amber-50 text-amber-800">Processing</Badge>;
    case "COMPLETED":
      return <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">Completed</Badge>;
    default:
      return <Badge variant="secondary">Registered</Badge>;
  }
}