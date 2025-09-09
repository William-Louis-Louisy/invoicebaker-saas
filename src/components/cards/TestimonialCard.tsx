import Image from "next/image";
import React from "react";

interface TestimonialCardProps {
  body: string;
  authorName: string;
  authorImageUrl: string;
}

export default function TestimonialCard({
  body,
  authorName,
  authorImageUrl,
}: TestimonialCardProps) {
  return (
    <figure className="rounded-2xl bg-element p-6 shadow-lg ring-1 ring-foreground/5">
      <blockquote>
        <p>{`“${body}”`}</p>
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-x-4">
        <Image
          alt=""
          src={authorImageUrl}
          className="rounded-full bg-neutral/15"
          width={40}
          height={40}
        />

        <div className="font-semibold text-alternative">{authorName}</div>
      </figcaption>
    </figure>
  );
}
