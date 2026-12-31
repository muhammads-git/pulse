"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, LoaderCircle } from "lucide-react";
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
import { loginSchema } from "@/lib/validation/auth";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState("");
  const [registrationNotice, setRegistrationNotice] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    setRegistrationNotice(new URLSearchParams(window.location.search).has("registered"));
  }, []);

  const onSubmit: SubmitHandler<LoginValues> = async (values) => {
    setApiError("");
    try {
      await api.login(values.email, values.password);
      router.replace("/");
      router.refresh();
    } catch (error) {
      setApiError(
        error instanceof ApiError
          ? error.message
          : "We couldn't sign you in. Please try again.",
      );
    }
  };

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Sign in to Pulse"
      description="Use your account credentials to continue to your workspace."
    >
      {registrationNotice ? (
        <div className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          Your account is ready. Sign in to get started.
        </div>
      ) : null}
      {apiError ? (
        <Alert className="mb-5" title="Sign-in failed">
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
            autoComplete="current-password"
            className="mt-2"
            id="password"
            placeholder="Enter your password"
            type="password"
            {...register("password")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          <FieldError id="password-error">{errors.password?.message}</FieldError>
        </div>
        <Button className="w-full" disabled={isSubmitting} size="lg" type="submit">
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              Signing in
            </>
          ) : (
            <>
              Sign in
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-500">
        New to Pulse?{" "}
        <Link className="font-semibold text-accent-700 hover:text-accent-800" href="/register">
          Create an account
        </Link>
      </p>
    </AuthFrame>
  );
}
