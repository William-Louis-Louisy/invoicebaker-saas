"use client";
import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CheckIcon } from "@phosphor-icons/react";

interface PricingCardProps {
  selected: boolean;
  title: string;
  description: string;
  price: number;
  recurrence: string;
  buttonLabel: string;
  href: string;
  features: string[];
}

export default function PricingCard({
  selected,
  title,
  description,
  price,
  recurrence,
  buttonLabel,
  href,
  features,
}: PricingCardProps) {
  return (
    <div
      className={cn(
        "bg-element rounded-3xl h-full flex flex-col items-start gap-6 p-10 shadow-md border-2",
        selected ? "border-foreground" : "border-transparent"
      )}
    >
      <div className="flex flex-col items-start gap-4">
        <p className="font-semibold text-lg">{title}</p>
        <p className="text-sm max-w-76">{description}</p>
        <p className="inline-flex items-baseline">
          <span className="font-semibold text-4xl">€{price}</span>
          <span className="font-semibold text-sm">/{recurrence}</span>
        </p>
        <Link
          href={href}
          className={cn(
            "w-full min-w-76 rounded-md border-2 inline-flex items-center justify-center py-2.5 mt-2",
            selected
              ? "border-alternative bg-alternative text-element text-sm font-semibold hover:bg-alternative/75 hover:border-alternative/75"
              : "border-foreground bg-transparent text-foreground text-sm font-semibold"
          )}
        >
          {buttonLabel}
        </Link>
      </div>
      <div className="flex flex-col items-start gap-2">
        {features.map((feature) => (
          <p key={feature} className="text-sm inline-flex items-center gap-2">
            <CheckIcon size={20} weight="regular" /> {feature}
          </p>
        ))}
      </div>
    </div>
  );
}
