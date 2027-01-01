"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, RadioTower } from "lucide-react";

import { EndpointEmptyState } from "@/components/endpoint-empty-state";
import { EndpointList } from "@/components/endpoint-list";
import { PageHeading } from "@/components/page-heading";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEndpoints } from "@/lib/hooks/use-endpoints";

export default function EndpointsPage() {
  const router = useRouter();
  const { endpoints, loading, error, reload } = useEndpoints();
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const notice = search.has("created")
      ? "Endpoint added to your inventory."
      : search.has("updated")
        ? "Endpoint configuration updated."
        : "";
    if (notice) {
      setSavedNotice(notice);
      router.replace("/endpoints", { scroll: false });
    }
  }, [router]);

  return (
    <>
      <PageHeading
        description="Configure the external APIs Pulse should keep on your radar."
        eyebrow="Workspace"
        title="Monitored endpoints"
        action={
          <Button asChild>
            <Link href="/endpoints/new">
              <Plus aria-hidden="true" className="h-4 w-4" />
              Add endpoint
            </Link>
          </Button>
        }
      />

      {savedNotice ? (
        <div className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          {savedNotice}
        </div>
      ) : null}

      {error ? (
        <Alert className="mb-5" title="Couldn't load endpoints">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button onClick={() => void reload()} size="sm" variant="secondary">
              <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Alert>
      ) : null}

      {loading ? (
        <Card className="flex min-h-[270px] flex-col items-center justify-center p-8 text-center">
          <RefreshCw
            aria-hidden="true"
            className="h-5 w-5 animate-spin text-accent-600"
          />
          <p className="mt-4 text-sm font-medium text-ink-900">Loading endpoints</p>
          <p className="mt-1 text-xs text-slate-500">Fetching your current inventory.</p>
        </Card>
      ) : error && endpoints.length === 0 ? (
        <Card className="flex min-h-[220px] flex-col items-center justify-center p-8 text-center">
          <p className="text-sm font-medium text-ink-900">Endpoint inventory unavailable</p>
          <p className="mt-1 text-xs text-slate-500">
            Retry when the connection to Pulse is available.
          </p>
        </Card>
      ) : endpoints.length === 0 ? (
        <Card>
          <EndpointEmptyState />
        </Card>
      ) : (
        <EndpointList endpoints={endpoints} />
      )}

      {!loading && endpoints.length > 0 ? (
        <p className="mt-5 flex items-center gap-2 text-xs text-slate-400">
          <RadioTower aria-hidden="true" className="h-3.5 w-3.5" />
          Endpoint status reflects its saved configuration; check execution isn&apos;t available yet.
        </p>
      ) : null}
    </>
  );
}
