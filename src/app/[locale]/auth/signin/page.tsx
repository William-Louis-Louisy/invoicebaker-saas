"use client";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import MaxWidthWrapper from "@/components/commons/MaxWidthWrapper";

type SessionResponse = {
  user?: {
    role?: "user" | "ADMIN";
  };
};

const NEXTAUTH_ERROR_CODES = [
  "Signin",
  "OAuthSignin",
  "OAuthCallback",
  "OAuthCreateAccount",
  "EmailCreateAccount",
  "Callback",
  "OAuthAccountNotLinked",
  "EmailSignin",
  "CredentialsSignin",
  "SessionRequired",
  "Default",
] as const;
type NextAuthErrorCode = (typeof NEXTAUTH_ERROR_CODES)[number];

export default function SignInPage() {
  const t = useTranslations("SignInPage");
  const tErr = useTranslations("AuthErrors");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrlParam = searchParams.get("callbackUrl");
  const defaultRedirect = `/${locale}`;
  const urlErrorCode = searchParams.get("error") as NextAuthErrorCode | null;
  const [loading, setLoading] = useState(false);
  const [credErrorCode, setCredErrorCode] = useState<NextAuthErrorCode | null>(
    null
  );

  const resolveAuthError = (code: string | null): string | null => {
    if (!code) return null;
    const key: NextAuthErrorCode = NEXTAUTH_ERROR_CODES.includes(
      code as NextAuthErrorCode
    )
      ? (code as NextAuthErrorCode)
      : "Default";
    return tErr(key);
  };

  const globalError =
    resolveAuthError(urlErrorCode) ?? resolveAuthError(credErrorCode);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCredErrorCode(null);
    setLoading(true);

    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(fd.get("password") || "");
    const callbackUrl = callbackUrlParam;

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: callbackUrl ?? defaultRedirect,
      });

      if (result?.error) {
        const code = NEXTAUTH_ERROR_CODES.includes(
          result.error as NextAuthErrorCode
        )
          ? (result.error as NextAuthErrorCode)
          : "Default";
        setCredErrorCode(code);
        return;
      }

      let target = result?.url ?? undefined;

      if (!target && callbackUrl) {
        try {
          const resolved = new URL(callbackUrl, window.location.href);
          if (resolved.origin === window.location.origin) {
            target = callbackUrl;
          }
        } catch {
          target = undefined;
        }
      }

      if (!target) {
        try {
          const sessionRes = await fetch("/api/auth/session");
          if (sessionRes.ok) {
            const session: SessionResponse = await sessionRes.json();
            const role = session.user?.role === "ADMIN" ? "ADMIN" : "user";
            target = role === "ADMIN" ? `/${locale}/admin` : `/${locale}`;
          }
        } catch {
          target = undefined;
        }
      }

      if (!target) {
        target = defaultRedirect;
      }

      if (target) {
        try {
          const resolved = new URL(target, window.location.href);
          if (resolved.origin === window.location.origin) {
            const next = `${resolved.pathname}${resolved.search}${resolved.hash}`;
            router.push(next);
            router.refresh();
          } else {
            window.location.href = resolved.toString();
          }
        } catch {
          router.push(target);
          router.refresh();
        }
      }
    } catch (err) {
      setCredErrorCode("Default");
    } finally {
      setLoading(false);
    }
  }

  function handleGoogleSignIn() {
    setLoading(true);
    const callbackUrl = callbackUrlParam ?? defaultRedirect;
    void signIn("google", { callbackUrl }).catch(() => {
      setLoading(false);
      setCredErrorCode("Default");
    });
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

          <form onSubmit={onSubmit} method="POST" className="space-y-6">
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
                  autoComplete="current-password"
                  className="text-input"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 rounded border border-foreground accent-alternative"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-3 block text-sm leading-6"
                >
                  {t("rememberMe")}
                </label>
              </div>

              <div className="text-sm leading-6">
                <a
                  href="#"
                  className="font-semibold text-foreground hover:text-alternative duration-200"
                >
                  {t("forgotPassword")}
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full justify-center rounded-full px-3 py-1.5 text-sm font-semibold leading-6 border-2 hover:border-alternative hover:bg-alternative hover:text-element duration-200 cursor-pointer"
              >
                {t("signIn")}
              </button>
            </div>
          </form>

          <div>
            <div className="relative mt-8">
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center"
              >
                <div className="w-full border-t border-neutral" />
              </div>
              <div className="relative flex justify-center text-sm font-medium leading-6">
                <span className="bg-element px-6">{t("orContinueWith")}</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4">
              <button
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-foreground px-3 py-2 text-sm font-semibold text-element hover:bg-alternative duration-200"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                  <path
                    d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z"
                    fill="#EA4335"
                  />
                  <path
                    d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z"
                    fill="#4285F4"
                  />
                  <path
                    d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.2654 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z"
                    fill="#34A853"
                  />
                </svg>
                <span className="text-sm font-semibold leading-6">Google</span>
              </button>
            </div>
          </div>

          <p className="mt-10 text-center text-sm text-gray-500">
            {t("noAccount")}
            <Link
              href="/auth/signup"
              className="ml-2 font-semibold leading-6 text-foreground hover:text-alternative duration-200"
            >
              {t("createAccount")}
            </Link>
          </p>
        </div>
      </div>
    </MaxWidthWrapper>
  );
}
