"use client";

import { usePathname } from "next/navigation";
import { isPackagePath } from "@/lib/package-path";
import { CarLoader } from "./car-loader";

/** The loading car for the page being opened: with the Kingdom's map on the package pages */
export function PageLoader() {
  return <CarLoader map={isPackagePath(usePathname() ?? "")} />;
}
