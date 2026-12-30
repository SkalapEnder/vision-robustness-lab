"use client";

import { lazy, Suspense } from "react";
import Skeleton from "@mui/material/Skeleton";

const MetricsContainer = lazy(() =>
  import("./MetricsContainer").then((module) => ({ default: module.MetricsContainer })),
);

/** Код страницы скачивается, когда она впервые показана, а не вместе с формой входа. */
export function LazyMetrics() {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={480} />}>
      <MetricsContainer />
    </Suspense>
  );
}
