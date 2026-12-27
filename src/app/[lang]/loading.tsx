import { Suspense } from "react";
import { CarLoader } from "@/components/site/car-loader";
import { PageLoader } from "@/components/site/page-loader";

/** while the next page loads */
export default function Loading() {
  return (
    <div className="min-h-[60vh] grid place-items-center">
      <Suspense fallback={<CarLoader />}>
        <PageLoader />
      </Suspense>
    </div>
  );
}
