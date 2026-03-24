"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import MaxWidthWrapper from "@/components/commons/MaxWidthWrapper";

type ZodIssue = { path: (string | number)[]; message: string };
type ErrorResponse = { message: string; issues?: ZodIssue[] };
type SuccessResponse = { message: string; user: { _id: string } };

function isErrorResponse(x: unknown): x is ErrorResponse {
  return (
    typeof x === "object" &&
    x !== null &&
    "message" in x &&
    typeof (x as { message?: unknown }).message === "string"
  );
}

function isSuccessResponse(x: unknown): x is SuccessResponse {
  return (
    typeof x === "object" &&
    x !== null &&
    "message" in x &&
    "user" in x &&
    typeof (x as { message?: unknown }).message === "string" &&
    typeof (x as { user?: unknown }).user === "object" &&
    (x as { user?: { _id?: unknown } }).user?._id != null
  );
}

export default function SignUpPage() {
  const t = useTranslations("SignUpPage");
  const tErr = useTranslations("SignupErrors");
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setGlobalError(null);
    setFieldErrors({});

    const fd = new FormData(e.currentTarget);
    const payload = {
      firstName: String(fd.get("firstName") || "").trim(),
      lastName: String(fd.get("lastName") || "").trim(),
      email: String(fd.get("email") || "")
        .trim()
        .toLowerCase(),
      password: String(fd.get("password") || ""),
      businessName: String(fd.get("businessName") || "").trim() || undefined,
    };

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: unknown = await res.json().catch(() => ({}));

      if (res.status === 201 && isSuccessResponse(data)) {
        // Succès → petit feedback puis redirection vers sign-in
        // (si tu préfères auto sign-in, on le fera dans l’étape suivante)
        setTimeout(() => router.replace("/auth/signin"), 600);
        return;
      }

      if (res.status === 409) {
        setGlobalError(tErr("EmailAlreadyInUse"));
        return;
      }

      if (res.status === 400 && isErrorResponse(data)) {
        setGlobalError(tErr("InvalidInput"));
        if (Array.isArray(data.issues)) {
          const fe: Record<string, string> = {};
          for (const issue of data.issues) {
            const key = String(issue.path?.[0] ?? "");
            if (key) fe[key] = issue.message;
          }
          setFieldErrors(fe);
        }
        return;
      }

      setGlobalError(tErr("ServerError"));
    } catch {
      setGlobalError(tErr("NetworkError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <MaxWidthWrapper className="flex min-h-page flex-1 flex-col justify-center py-8 sm:px-6 lg:px-8 mt-16">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center">{t("title")}</h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px]">
        <div className="bg-element px-6 py-12 shadow sm:rounded-lg sm:px-12">
          {globalError && (
            <div className="mb-6 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {globalError}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-6" noValidate>
            <div>
              <label
                htmlFor="firstName"
                className="block text-sm font-medium leading-6"
              >
                {t("firstName")}
              </label>
              <div className="mt-1">
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  className="text-input"
                  disabled={loading}
                />
              </div>
              {fieldErrors.firstName && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="block text-sm font-medium leading-6"
              >
                {t("lastName")}
              </label>
              <div className="mt-1">
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  className="text-input"
                  disabled={loading}
                />
              </div>
              {fieldErrors.lastName && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.lastName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium leading-6"
              >
                {t("email")}
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="text-input"
                  disabled={loading}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium leading-6"
              >
                {t("password")}
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="text-input"
                  disabled={loading}
                />
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="businessName"
                className="block text-sm font-medium leading-6"
              >
                {t("businessName")}
              </label>
              <div className="mt-1">
                <input
                  id="businessName"
                  name="businessName"
                  type="text"
                  className="text-input"
                  disabled={loading}
                />
              </div>
              {fieldErrors.businessName && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.businessName}
                </p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full justify-center rounded-full px-3 py-1.5 text-sm font-semibold leading-6 border-2 hover:border-alternative hover:bg-alternative hover:text-element duration-200 cursor-pointer disabled:opacity-60"
              >
                {loading ? t("creating") : t("signUp")}
              </button>
            </div>
          </form>

          <p className="mt-10 text-center text-sm text-gray-500">
            {t("haveAccount")}
            <Link
              href="/auth/signin"
              className="ml-2 font-semibold leading-6 text-foreground hover:text-alternative duration-200"
            >
              {t("goSignIn")}
            </Link>
          </p>
        </div>
      </div>
    </MaxWidthWrapper>
  );
}
