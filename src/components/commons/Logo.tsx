import React from "react";
import { Link } from "@/i18n/navigation";

export default function Logo() {
  return (
    <Link
      href={"/"}
      className="md:inline-flex items-center text-2xl font-bold font-quicksand"
    >
      <span className="text-alternative">Invoice</span>
      <span className="text-accent">Baker</span>
    </Link>
  );
}
