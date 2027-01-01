"use client";

import { Plus, Trash2 } from "lucide-react";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useFieldArray } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EndpointFormValues } from "@/lib/validation/endpoint";

interface KeyValueEditorProps {
  control: Control<EndpointFormValues>;
  errors: FieldErrors<EndpointFormValues>;
  register: UseFormRegister<EndpointFormValues>;
  name: "headers" | "queryParams";
  title: string;
  description: string;
  keyPlaceholder: string;
  valuePlaceholder: string;
}

export function KeyValueEditor({
  control,
  errors,
  register,
  name,
  title,
  description,
  keyPlaceholder,
  valuePlaceholder,
}: KeyValueEditorProps) {
  const { fields, append, remove } = useFieldArray({ control, name });
  const fieldErrors = errors[name];

  return (
    <section>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h3 className="text-sm font-semibold text-ink-950">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>
        <Button
          onClick={() => append({ key: "", value: "" })}
          size="sm"
          type="button"
          variant="secondary"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          Add row
        </Button>
      </div>

      {fields.length === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50/60 px-4 py-5 text-center">
          <p className="text-xs text-slate-500">No {title.toLowerCase()} added.</p>
          <button
            className="mt-1 text-xs font-semibold text-accent-700 hover:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            onClick={() => append({ key: "", value: "" })}
            type="button"
          >
            Add a key and value
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.25rem] gap-3 px-1 sm:grid">
            <Label className="text-xs text-slate-500">Key</Label>
            <Label className="text-xs text-slate-500">Value</Label>
            <span aria-hidden="true" />
          </div>
          {fields.map((field, index) => {
            const rowError = fieldErrors?.[index];
            const keyError = rowError && "key" in rowError ? rowError.key?.message : undefined;
            const valueError =
              rowError && "value" in rowError ? rowError.value?.message : undefined;

            return (
              <div
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.25rem] items-start gap-2 sm:gap-3"
                key={field.id}
              >
                <div>
                  <Label className="sr-only sm:hidden" htmlFor={`${name}-${index}-key`}>
                    Key
                  </Label>
                  <Input
                    autoComplete="off"
                    id={`${name}-${index}-key`}
                    placeholder={keyPlaceholder}
                    {...register(`${name}.${index}.key`)}
                    aria-invalid={Boolean(keyError)}
                  />
                  <FieldError>{keyError}</FieldError>
                </div>
                <div>
                  <Label className="sr-only sm:hidden" htmlFor={`${name}-${index}-value`}>
                    Value
                  </Label>
                  <Input
                    autoComplete="off"
                    id={`${name}-${index}-value`}
                    placeholder={valuePlaceholder}
                    {...register(`${name}.${index}.value`)}
                    aria-invalid={Boolean(valueError)}
                  />
                  <FieldError>{valueError}</FieldError>
                </div>
                <Button
                  aria-label={`Remove ${title.toLowerCase()} row ${index + 1}`}
                  className="mt-0.5 text-slate-500 hover:text-rose-700"
                  onClick={() => remove(index)}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
