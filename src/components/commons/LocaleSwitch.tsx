"use client";

import { cn } from "@/lib/utils";
import { useTransition } from "react";
import { Switch } from "@headlessui/react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";

const FLAGS: Record<"en" | "fr", string> = {
  en: "/uk.png",
  fr: "/france.png",
};

export default function LocaleSwitch() {
  const t = useTranslations("LocaleSwitch");
  const currentLocale = useLocale() as "en" | "fr";
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [isPending, startTransition] = useTransition();

  const isFR = currentLocale === "fr";
  const trackFlag = isFR ? FLAGS.fr : FLAGS.en;

  const setLocale = (next: "en" | "fr") => {
    if (next === currentLocale) return;
    startTransition(() => {
      router.replace({ pathname, query: params }, { locale: next });
    });
  };

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <button
        type="button"
        onClick={() => setLocale("en")}
        disabled={isPending}
        className={cn(
          "text-xs sm:text-sm font-medium transition-colors",
          !isFR ? "text-foreground" : "text-foreground/60"
        )}
        aria-pressed={!isFR}
        title={t("english")}
      >
        {t("english")}
      </button>

      <Switch
        checked={isFR}
        onChange={(checked) => setLocale(checked ? "fr" : "en")}
        disabled={isPending}
        aria-label={t("switchAria")}
        className={cn(
          "group relative inline-flex h-8 w-16 cursor-pointer rounded-full border border-foreground/10 overflow-hidden",
          "focus:outline-none focus:ring-2 focus:ring-alternative focus:ring-offset-2",
          "disabled:opacity-60"
        )}
        title={isFR ? t("french") : t("english")}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-center bg-cover backdrop-opacity-40"
          style={{ backgroundImage: `url(${trackFlag})` }}
        />
        <span aria-hidden="true" className="absolute inset-0 bg-black/30" />
        <span
          aria-hidden="true"
          className={cn(
            "relative pointer-events-none inline-block h-7 w-7 rounded-full bg-element shadow ring-0",
            "translate-x-1 transition-transform duration-200 ease-in-out",
            "group-data-[checked]:translate-x-8"
          )}
        />
      </Switch>
      <button
        type="button"
        onClick={() => setLocale("fr")}
        disabled={isPending}
        className={cn(
          "text-xs sm:text-sm font-medium transition-colors",
          isFR ? "text-foreground" : "text-foreground/60"
        )}
        aria-pressed={isFR}
        title={t("french")}
      >
        {t("french")}
      </button>
    </div>
  );
}
