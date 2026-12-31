import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface AlertProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

export function Alert({ children, className, title }: AlertProps) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800",
        className,
      )}
      role="alert"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
