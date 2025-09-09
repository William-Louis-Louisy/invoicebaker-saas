import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import herodraw from "../../../public/herodraw.png";
import MaxWidthWrapper from "../commons/MaxWidthWrapper";

export default function HeroSection() {
  const t = useTranslations("HomePage");
  return (
    <div className="bg-background">
      <MaxWidthWrapper className="min-h-page grid grid-cols-1 lg:grid-cols-2 gap-8 mt-16">
        <div className="flex flex-col gap-8 justify-center items-center size-full">
          <h2>{t("title")}</h2>
          <p className="max-w-md text-xl text-pretty">{t("description")}</p>
          <Link href="#" className="cta">
            {t("cta")}
          </Link>
        </div>
        <div className="flex relative size-full max-w-xl aspect-square">
          <Image src={herodraw} fill objectFit="contain" alt={"Hero Picture"} />
        </div>
      </MaxWidthWrapper>
    </div>
  );
}
