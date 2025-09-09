"use client";
import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import MaxWidthWrapper from "../commons/MaxWidthWrapper";
import featuresdraw from "../../../public/featuresdraw.png";
import {
  DatabaseIcon,
  DownloadIcon,
  FilesIcon,
  LockIcon,
  PaintBrushIcon,
  PaperPlaneTiltIcon,
} from "@phosphor-icons/react";

export default function FeaturesSection() {
  const t = useTranslations("HomePage.features");
  return (
    <MaxWidthWrapper className="min-h-page mt-16 gap-8 flex flex-col items-center justify-center">
      <div className="grid grid-cols-1 lg:grid-cols-3">
        <div className="col-span-2 flex flex-col justify-center gap-6">
          <div className="font-montserrat flex flex-col gap-1">
            <span className="font-semibold text-alternative leading-4">
              {t("accent")}
            </span>
            <h2>{t("title")}</h2>
          </div>
          <p className="text-xl">{t("description")}</p>
        </div>

        <div className="">
          <Image
            src={featuresdraw}
            alt="Feature Picture"
            width={384}
            height={384}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-y-8 gap-x-16">
        <div className="flex gap-2">
          <span className="size-6 text-alternative">
            <FilesIcon size={24} weight="fill" />
          </span>
          <p>
            <span className="font-semibold">{t("creation.title")}</span>{" "}
            {t("creation.sub")}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="size-6 text-alternative">
            <DatabaseIcon size={24} weight="fill" />
          </span>
          <p>
            <span className="font-semibold">{t("history.title")}</span>{" "}
            {t("history.sub")}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="size-6 text-alternative">
            <PaperPlaneTiltIcon size={24} weight="fill" />
          </span>
          <p>
            <span className="font-semibold">{t("mailing.title")}</span>{" "}
            {t("mailing.sub")}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="size-6 text-alternative">
            <PaintBrushIcon size={24} weight="fill" />
          </span>
          <p>
            <span className="font-semibold">{t("customization.title")}</span>{" "}
            {t("customization.sub")}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="size-6 text-alternative">
            <DownloadIcon size={24} weight="fill" />
          </span>
          <p>
            <span className="font-semibold">{t("download.title")}</span>{" "}
            {t("download.sub")}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="size-6 text-alternative">
            <LockIcon size={24} weight="fill" />
          </span>
          <p>
            <span className="font-semibold">{t("security.title")}</span>{" "}
            {t("security.sub")}
          </p>
        </div>
      </div>
    </MaxWidthWrapper>
  );
}
