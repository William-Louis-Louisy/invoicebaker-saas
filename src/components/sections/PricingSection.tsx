import React from "react";
import MaxWidthWrapper from "../commons/MaxWidthWrapper";
import { useTranslations } from "next-intl";
import PricingCard from "../cards/PricingCard";
import pricesleft from "../../../public/pricesleft.png";
import pricesright from "../../../public/pricesright.png";
import Image from "next/image";

export default function PricingSection() {
  const t = useTranslations("HomePage.pricing");
  return (
    <div className="bg-background relative">
      <MaxWidthWrapper className="min-h-page flex flex-col items-center justify-center gap-8 mt-16 z-50">
        <div className="flex flex-col justify-center items-center gap-6 text-center text-pretty">
          <div className="font-montserrat flex flex-col gap-1">
            <span className="font-semibold text-alternative leading-4">
              {t("accent")}
            </span>
            <h2>{t("title")}</h2>
          </div>
          <p className="max-w-lg text-xl">{t("description")}</p>
        </div>

        <div className="inline-flex items-stretch gap-8">
          <PricingCard
            selected={false}
            title={t("freemium.title")}
            description={t("freemium.description")}
            price={0}
            recurrence={t("recurrence")}
            buttonLabel={t("currentPlan")}
            href="#"
            features={[
              t("freemium.feature1"),
              t("freemium.feature2"),
              t("freemium.feature3"),
              t("freemium.feature4"),
            ]}
          />
          <PricingCard
            selected={true}
            title={t("premium.title")}
            description={t("premium.description")}
            price={9}
            recurrence={t("recurrence")}
            buttonLabel={t("selectPlan")}
            href="#"
            features={[
              t("premium.feature1"),
              t("premium.feature2"),
              t("premium.feature3"),
              t("premium.feature4"),
            ]}
          />
        </div>
      </MaxWidthWrapper>

      <Image
        src={pricesleft}
        alt="Prices Picture"
        width={320}
        height={320}
        className="absolute bottom-0 left-0"
      />
      <Image
        src={pricesright}
        alt="Prices Picture"
        width={320}
        height={320}
        className="absolute top-1/5 right-0"
      />
    </div>
  );
}
