import { Activity } from "lucide-react";

import { cn } from "@/lib/utils";

interface BrandProps {
  inverse?: boolean;
  compact?: boolean;
}

export function Brand({ inverse = false, compact = false }: BrandProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg",
          inverse ? "bg-white/10 text-teal-300" : "bg-accent-50 text-accent-700",
        )}
      >
        <Activity aria-hidden="true" className="h-5 w-5" strokeWidth={2.2} />
      </span>
      {!compact ? (
        <span
          className={cn(
            "text-[17px] font-semibold tracking-tight",
            inverse ? "text-white" : "text-ink-950",
          )}
        >
          pulse<span className={inverse ? "text-teal-300" : "text-accent-600"}>.</span>
        </span>
      ) : null}
    </div>
  );
}
