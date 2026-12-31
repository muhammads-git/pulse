"use client";

import Link from "next/link";
import { Activity, ArrowRight, CheckCircle2, RadioTower } from "lucide-react";

import { EndpointEmptyState } from "@/components/endpoint-empty-state";
import { PageHeading } from "@/components/page-heading";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useEndpoints } from "@/lib/hooks/use-endpoints";

export default function OverviewPage() {
  const { endpoints, loading, error, reload } = useEndpoints();
  const activeCount = endpoints.filter((endpoint) => endpoint.is_active).length;

  return (
    <>
      <PageHeading
        description="A clear view of your API inventory and monitoring setup."
        eyebrow="Workspace"
        title="Overview"
        action={
          <Button asChild>
            <Link href="/endpoints/new">
              <RadioTower aria-hidden="true" className="h-4 w-4" />
              Add endpoint
            </Link>
          </Button>
        }
      />

      {error ? (
        <Alert className="mb-6" title="Couldn't load your workspace">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button onClick={() => void reload()} size="sm" variant="secondary">
              Try again
            </Button>
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-start justify-between p-5 sm:p-6">
            <div>
              <p className="text-sm font-medium text-slate-500">Registered endpoints</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-ink-950">
                {loading ? <span className="text-slate-300">—</span> : endpoints.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">In your monitoring inventory</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-50 text-accent-700">
              <RadioTower aria-hidden="true" className="h-[18px] w-[18px]" />
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-start justify-between p-5 sm:p-6">
            <div>
              <p className="text-sm font-medium text-slate-500">Configured as active</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-ink-950">
                {loading ? <span className="text-slate-300">—</span> : activeCount}
              </p>
              <p className="mt-1 text-xs text-slate-400">Based on endpoint configuration</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 aria-hidden="true" className="h-[18px] w-[18px]" />
            </span>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-ink-950">Endpoint inventory</h2>
              <p className="mt-1 text-xs text-slate-500">Your registered API targets</p>
            </div>
            <Link
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent-700 hover:text-accent-800"
              href="/endpoints"
            >
              View all
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          {loading ? (
            <CardContent>
              <div className="space-y-4" aria-label="Loading endpoints" role="status">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-3/5 animate-pulse rounded bg-slate-100" />
              </div>
            </CardContent>
          ) : error && endpoints.length === 0 ? (
            <CardContent>
              <p className="text-sm font-medium text-ink-900">Inventory unavailable</p>
              <p className="mt-1 text-xs text-slate-500">
                Your endpoints couldn&apos;t be loaded. Retry when the connection is available.
              </p>
            </CardContent>
          ) : endpoints.length === 0 ? (
            <EndpointEmptyState />
          ) : (
            <div className="divide-y divide-line">
              {endpoints.slice(0, 5).map((endpoint) => (
                <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6" key={endpoint.id}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900">{endpoint.name}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{endpoint.url}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded border border-line bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-600">
                      {endpoint.method}
                    </span>
                    <span
                      aria-label={endpoint.is_active ? "Active" : "Paused"}
                      className={`h-2 w-2 rounded-full ${endpoint.is_active ? "bg-emerald-500" : "bg-slate-300"}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity aria-hidden="true" className="h-4 w-4 text-accent-700" />
              <h2 className="text-sm font-semibold text-ink-950">Monitoring activity</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">Check history and response health</p>
          </CardHeader>
          <CardContent className="flex min-h-[190px] flex-col items-center justify-center py-9 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400">
              <Activity aria-hidden="true" className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-ink-900">No monitoring data yet</p>
            <p className="mt-1.5 max-w-xs text-xs leading-5 text-slate-500">
              The current API doesn&apos;t expose check results or metrics. This space will show
              activity when those features are available.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
