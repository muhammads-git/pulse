"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { z } from "zod";

import { AuthFrame } from "@/components/auth-frame";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api/client";
import { registerSchema } from "@/lib/validation/auth";

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState("");
  const [created, setCreated] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  useEffect(() => {
    if (!created) return;
    const timer = window.setTimeout(() => {
      router.replace("/login?registered=1");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [created, router]);

  const onSubmit: SubmitHandler<RegisterValues> = async (values) => {
    setApiError("");
    try {
      await api.register(values.email, values.password);
      setCreated(true);
    } catch (error) {
      setApiError(
        error instanceof ApiError
          ? error.message
          : "We couldn't create your account. Please try again.",
      );
    }
  };

  if (created) {
    return (
      <AuthFrame
        eyebrow="Account created"
        title="You're ready to get started"
        description="Your account was created. Sign in to open your Pulse workspace."
      >
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 aria-hidden="true" className="mx-auto h-9 w-9 text-emerald-600" />
          <p className="mt-3 text-sm font-medium text-emerald-900">
            Taking you to sign in…
          </p>
        </div>
        <Link
          className="mt-5 block text-center text-sm font-semibold text-accent-700 hover:text-accent-800"
          href="/login?registered=1"
        >
          Continue to sign in now
        </Link>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      eyebrow="Get started"
      title="Create your account"
      description="Create a secure Pulse account to manage the APIs you monitor."
    >
      {apiError ? (
        <Alert className="mb-5" title="Registration failed">
          {apiError}
        </Alert>
      ) : null}
      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input
            autoComplete="email"
            className="mt-2"
            id="email"
            placeholder="you@company.com"
            type="email"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          <FieldError id="email-error">{errors.email?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            autoComplete="new-password"
            className="mt-2"
            id="password"
            placeholder="At least 8 characters"
            type="password"
            {...register("password")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          <FieldError id="password-error">{errors.password?.message}</FieldError>
          <p className="mt-1.5 text-xs text-slate-400">Use 8–128 characters.</p>
        </div>
        <Button className="w-full" disabled={isSubmitting} size="lg" type="submit">
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              Creating account
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link className="font-semibold text-accent-700 hover:text-accent-800" href="/login">
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}
