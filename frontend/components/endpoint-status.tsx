import { CircleCheck, CircleX } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function EndpointStatus({ active }: { active: boolean }) {
  return active ? (
    <Badge className="border-emerald-200 bg-emerald-50 text-emerald-800">
      <CircleCheck aria-hidden="true" className="mr-1.5 h-3.5 w-3.5" />
      Active
    </Badge>
  ) : (
    <Badge className="border-slate-200 bg-slate-100 text-slate-600">
      <CircleX aria-hidden="true" className="mr-1.5 h-3.5 w-3.5" />
      Paused
    </Badge>
  );
}
