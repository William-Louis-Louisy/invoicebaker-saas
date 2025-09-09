import React from "react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import TestimonialCard from "../cards/TestimonialCard";
import MaxWidthWrapper from "../commons/MaxWidthWrapper";
import { testimonialsData } from "@/lib/testimonialsData";

export default function TestimonialsSection() {
  const t = useTranslations("HomePage.testimonials");

  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 transform-gpu overflow-hidden opacity-30 blur-3xl"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="ml-[max(50%,38rem)] aspect-[1313/771] w-[82.0625rem] bg-gradient-to-tr from-alternative to-foreground"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 flex transform-gpu overflow-hidden pt-32 opacity-25 blur-3xl sm:pt-40 xl:justify-end"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="ml-[-22rem] aspect-[1313/771] w-[82.0625rem] flex-none origin-top-right rotate-[30deg] bg-gradient-to-tr from-alternative to-accent xl:ml-0 xl:mr-[calc(50%-12rem)]"
        />
      </div>
      <MaxWidthWrapper className="min-h-page mt-16 pt-8 flex flex-col items-center gap-8">
        <div className="flex flex-col justify-center items-center gap-6 text-center text-pretty">
          <div className="font-montserrat flex flex-col gap-1 max-w-lg">
            <span className="font-semibold text-alternative leading-4">
              {t("accent")}
            </span>
            <h2>{t("title")}</h2>
          </div>
        </div>

        <div className="mx-auto grid max-w-2xl grid-cols-1 grid-rows-1 gap-6 text-sm leading-6 sm:grid-cols-2 xl:mx-0 xl:max-w-none xl:grid-flow-col xl:grid-cols-4">
          {testimonialsData.map((columnGroup, columnGroupIdx) => (
            <div
              key={columnGroupIdx}
              className="space-y-6 xl:contents xl:space-y-0"
            >
              {columnGroup.map((column, columnIdx) => (
                <div
                  key={columnIdx}
                  className={cn(
                    (columnGroupIdx === 0 && columnIdx === 0) ||
                      (columnGroupIdx === testimonialsData.length - 1 &&
                        columnIdx === columnGroup.length - 1)
                      ? "xl:row-span-2"
                      : "xl:row-start-1",
                    "space-y-6"
                  )}
                >
                  {column.map((testimonial) => (
                    <TestimonialCard
                      key={testimonial.authorName}
                      body={testimonial.body}
                      authorName={testimonial.authorName}
                      authorImageUrl={testimonial.authorImageUrl}
                    />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </MaxWidthWrapper>
    </div>
  );
}
