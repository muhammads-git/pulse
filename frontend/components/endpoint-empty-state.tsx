import Link from "next/link";
import { Plus, RadioTower } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EndpointEmptyState() {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center sm:py-16">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
        <RadioTower aria-hidden="true" className="h-5 w-5" />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-ink-950">No endpoints yet</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        Add an API endpoint to start building your monitoring inventory. Check history will appear
        here when the monitoring engine is available.
      </p>
      <Button asChild className="mt-6">
        <Link href="/endpoints/new">
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add endpoint
        </Link>
      </Button>
    </div>
  );
}
