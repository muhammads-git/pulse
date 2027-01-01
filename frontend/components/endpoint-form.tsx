"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle, RadioTower } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";

import { KeyValueEditor } from "@/components/key-value-editor";
import { PageHeading } from "@/components/page-heading";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api/client";
import type { EndpointRead, HttpMethod } from "@/lib/api/types";
import {
  endpointSchema,
  keyValueRowsToRecord,
  recordToKeyValueRows,
  statusCodesFromInput,
  type EndpointFormValues,
} from "@/lib/validation/endpoint";

const methods: HttpMethod[] = ["GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE"];

interface EndpointFormProps {
  endpointId?: string;
}

function toFormValues(endpoint: EndpointRead): EndpointFormValues {
  return {
    name: endpoint.name,
    url: endpoint.url,
    method: endpoint.method,
    checkInterval: endpoint.check_interval,
    timeout: endpoint.timeout,
    expectedStatusCodes: endpoint.expected_status_codes.join(", "),
    headers: recordToKeyValueRows(endpoint.headers),
    queryParams: recordToKeyValueRows(endpoint.query_params),
  };
}

export function EndpointForm({ endpointId }: EndpointFormProps) {
  const router = useRouter();
  const isEditing = Boolean(endpointId);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(isEditing);
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EndpointFormValues>({
    resolver: zodResolver(endpointSchema),
    defaultValues: {
      name: "",
      url: "",
      method: "GET",
      checkInterval: 60,
      timeout: 10,
      expectedStatusCodes: "200",
      headers: [],
      queryParams: [],
    },
  });

  useEffect(() => {
    if (!endpointId) return;
    let active = true;
    api.getEndpoint(endpointId)
      .then((endpoint) => {
        if (active) reset(toFormValues(endpoint));
      })
      .catch((error: unknown) => {
        if (!active) return;
        setApiError(
          error instanceof ApiError
            ? error.message
            : "We couldn't load this endpoint. Please try again.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [endpointId, reset]);

  const onSubmit: SubmitHandler<EndpointFormValues> = async (values) => {
    setApiError("");
    const requestBody = {
      name: values.name.trim(),
      url: values.url.trim(),
      method: values.method,
      check_interval: values.checkInterval,
      timeout: values.timeout,
      expected_status_codes: statusCodesFromInput(values.expectedStatusCodes),
      headers: keyValueRowsToRecord(values.headers),
      query_params: keyValueRowsToRecord(values.queryParams),
    };

    try {
      if (endpointId) {
        await api.updateEndpoint(endpointId, requestBody);
      } else {
        await api.createEndpoint(requestBody);
      }
      router.push("/endpoints?updated=1");
    } catch (error) {
      setApiError(
        error instanceof ApiError
          ? error.message
          : `We couldn't ${isEditing ? "update" : "create"} this endpoint. Please try again.`,
      );
    }
  };

  if (loading) {
    return (
      <Card className="flex min-h-[240px] max-w-3xl flex-col items-center justify-center p-8 text-center">
        <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-accent-600" />
        <p className="mt-4 text-sm font-medium text-ink-900">Loading endpoint configuration</p>
      </Card>
    );
  }

  return (
    <>
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-ink-900"
        href="/endpoints"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to endpoints
      </Link>
      <PageHeading
        description={
          isEditing
            ? "Update the endpoint and its request configuration."
            : "Add an external API to your Pulse inventory."
        }
        eyebrow={isEditing ? "Endpoint configuration" : "Endpoint setup"}
        title={isEditing ? "Edit endpoint" : "Add endpoint"}
      />

      {apiError ? (
        <Alert className="mb-5 max-w-3xl" title={isEditing ? "Endpoint unavailable" : "Couldn't save endpoint"}>
          {apiError}
        </Alert>
      ) : null}

      <form className="max-w-3xl" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink-950">Endpoint details</h2>
            <p className="mt-1 text-xs text-slate-500">Use a reachable HTTP or HTTPS URL.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                autoComplete="off"
                className="mt-2"
                id="name"
                maxLength={200}
                placeholder="Payments API"
                {...register("name")}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              <FieldError id="name-error">{errors.name?.message}</FieldError>
            </div>
            <div>
              <Label htmlFor="url">Endpoint URL</Label>
              <Input
                autoCapitalize="none"
                autoComplete="url"
                className="mt-2"
                id="url"
                placeholder="https://api.example.com/health"
                type="url"
                {...register("url")}
                aria-invalid={Boolean(errors.url)}
                aria-describedby={errors.url ? "url-error" : undefined}
              />
              <FieldError id="url-error">{errors.url?.message}</FieldError>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="method">HTTP method</Label>
                <select
                  className="mt-2 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-ink-900 shadow-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
                  id="method"
                  {...register("method")}
                >
                  {methods.map((method) => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
                <FieldError>{errors.method?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="expectedStatusCodes">Expected status codes</Label>
                <Input
                  className="mt-2"
                  id="expectedStatusCodes"
                  inputMode="numeric"
                  placeholder="200, 201"
                  {...register("expectedStatusCodes")}
                  aria-invalid={Boolean(errors.expectedStatusCodes)}
                  aria-describedby={errors.expectedStatusCodes ? "codes-error" : undefined}
                />
                <FieldError id="codes-error">{errors.expectedStatusCodes?.message}</FieldError>
                <p className="mt-1.5 text-xs text-slate-400">Separate multiple codes with commas.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink-950">Request headers</h2>
            <p className="mt-1 text-xs text-slate-500">
              Optional custom headers sent with future checks. Values are not included in error messages.
            </p>
          </CardHeader>
          <CardContent>
            <KeyValueEditor
              control={control}
              description="Add any header names and values required by this API."
              errors={errors}
              keyPlaceholder="Header name"
              name="headers"
              register={register}
              title="Headers"
              valuePlaceholder="Header value"
            />
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink-950">Query parameters</h2>
            <p className="mt-1 text-xs text-slate-500">
              Optional key-value parameters appended to the endpoint URL during future checks.
            </p>
          </CardHeader>
          <CardContent>
            <KeyValueEditor
              control={control}
              description="Add any parameter names and values; no preset list is used."
              errors={errors}
              keyPlaceholder="Parameter name"
              name="queryParams"
              register={register}
              title="Query parameters"
              valuePlaceholder="Parameter value"
            />
          </CardContent>
        </Card>

        <Card className="mt-5">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink-950">Check configuration</h2>
            <p className="mt-1 text-xs text-slate-500">
              These values are saved with the endpoint for future checks.
            </p>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="checkInterval">Check interval</Label>
              <div className="relative mt-2">
                <Input
                  className="pr-14"
                  id="checkInterval"
                  min={60}
                  step={1}
                  type="number"
                  {...register("checkInterval", { valueAsNumber: true })}
                  aria-invalid={Boolean(errors.checkInterval)}
                  aria-describedby={errors.checkInterval ? "interval-error" : undefined}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  seconds
                </span>
              </div>
              <FieldError id="interval-error">{errors.checkInterval?.message}</FieldError>
              <p className="mt-1.5 text-xs text-slate-400">Minimum interval is 60 seconds.</p>
            </div>
            <div>
              <Label htmlFor="timeout">Request timeout</Label>
              <div className="relative mt-2">
                <Input
                  className="pr-14"
                  id="timeout"
                  max={300}
                  min={0.1}
                  step={0.1}
                  type="number"
                  {...register("timeout", { valueAsNumber: true })}
                  aria-invalid={Boolean(errors.timeout)}
                  aria-describedby={errors.timeout ? "timeout-error" : undefined}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  seconds
                </span>
              </div>
              <FieldError id="timeout-error">{errors.timeout?.message}</FieldError>
              <p className="mt-1.5 text-xs text-slate-400">Must be greater than 0 and no more than 300.</p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-5 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button asChild variant="secondary">
            <Link href="/endpoints">Cancel</Link>
          </Button>
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? (
              <>
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                Saving endpoint
              </>
            ) : (
              <>
                <RadioTower aria-hidden="true" className="h-4 w-4" />
                {isEditing ? "Save changes" : "Save endpoint"}
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
