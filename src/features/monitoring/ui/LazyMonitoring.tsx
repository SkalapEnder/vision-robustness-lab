"use client";

import { lazy, Suspense } from "react";
import Skeleton from "@mui/material/Skeleton";

const MonitoringContainer = lazy(() =>
  import("./MonitoringContainer").then((module) => ({ default: module.MonitoringContainer })),
);

/** Код страницы скачивается, когда она впервые показана, а не вместе с формой входа. */
export function LazyMonitoring() {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={480} />}>
      <MonitoringContainer />
    </Suspense>
  );
}
