import Link from "next/link";
import { ArrowUpRight, Clock3, Globe2, Pencil, Timer } from "lucide-react";

import { EndpointStatus } from "@/components/endpoint-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { EndpointRead } from "@/lib/api/types";
import { formatDate } from "@/lib/utils";

function EndpointDetails({ endpoint }: { endpoint: EndpointRead }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs sm:grid-cols-3">
      <div>
        <p className="text-slate-400">Interval</p>
        <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-slate-700">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
          Every {endpoint.check_interval}s
        </p>
      </div>
      <div>
        <p className="text-slate-400">Timeout</p>
        <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-slate-700">
          <Timer aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
          {endpoint.timeout}s
        </p>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <p className="text-slate-400">Expected</p>
        <p className="mt-1 font-medium text-slate-700">
          {endpoint.expected_status_codes.join(", ")}
        </p>
      </div>
    </div>
  );
}

export function EndpointList({ endpoints }: { endpoints: EndpointRead[] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border border-line bg-white shadow-panel md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line bg-slate-50/80 text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">Endpoint</th>
                <th className="px-4 py-3.5 font-medium">Method</th>
                <th className="px-4 py-3.5 font-medium">Interval</th>
                <th className="px-4 py-3.5 font-medium">Timeout</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium">Added</th>
                <th className="px-4 py-3.5 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {endpoints.map((endpoint) => (
                <tr className="transition-colors hover:bg-slate-50/70" key={endpoint.id}>
                  <td className="max-w-[360px] px-5 py-4">
                    <p className="truncate font-medium text-ink-900">{endpoint.name}</p>
                    <a
                      className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500 hover:text-accent-700"
                      href={endpoint.url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <Globe2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{endpoint.url}</span>
                      <ArrowUpRight aria-hidden="true" className="h-3 w-3 shrink-0" />
                    </a>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className="font-mono text-[10px]">{endpoint.method}</Badge>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{endpoint.check_interval}s</td>
                  <td className="px-4 py-4 text-slate-600">{endpoint.timeout}s</td>
                  <td className="px-4 py-4">
                    <EndpointStatus active={endpoint.is_active} />
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-500">
                    {formatDate(endpoint.created_at)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link
                        aria-label={`Edit ${endpoint.name}`}
                        href={`/endpoints/${encodeURIComponent(endpoint.id)}/edit`}
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 md:hidden">
        {endpoints.map((endpoint) => (
          <Card className="p-4" key={endpoint.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-ink-950">{endpoint.name}</h2>
                <a
                  className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500"
                  href={endpoint.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  <Globe2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{endpoint.url}</span>
                </a>
                <p className="mt-1 text-[11px] text-slate-400">
                  {(endpoint.headers ? Object.keys(endpoint.headers).length : 0)} headers ·{" "}
                  {(endpoint.query_params ? Object.keys(endpoint.query_params).length : 0)} query parameters
                </p>
              </div>
              <EndpointStatus active={endpoint.is_active} />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Badge className="font-mono text-[10px]">{endpoint.method}</Badge>
              <span className="text-xs text-slate-400">Added {formatDate(endpoint.created_at)}</span>
              <Button asChild className="ml-auto" size="sm" variant="secondary">
                <Link
                  aria-label={`Edit ${endpoint.name}`}
                  href={`/endpoints/${encodeURIComponent(endpoint.id)}/edit`}
                >
                  <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                  Edit
                </Link>
              </Button>
            </div>
            <EndpointDetails endpoint={endpoint} />
          </Card>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>Showing {endpoints.length} {endpoints.length === 1 ? "endpoint" : "endpoints"}</span>
        <span>Delete isn&apos;t available in the current API.</span>
      </p>
      <div className="mt-5 md:hidden">
        <Button asChild variant="secondary">
          <Link href="/endpoints/new">Add endpoint</Link>
        </Button>
      </div>
    </>
  );
}
