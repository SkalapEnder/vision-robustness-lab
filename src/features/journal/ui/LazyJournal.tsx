"use client";

import { lazy, Suspense } from "react";
import Skeleton from "@mui/material/Skeleton";

const JournalContainer = lazy(() =>
  import("./JournalContainer").then((module) => ({ default: module.JournalContainer })),
);

/** Код страницы скачивается, когда она впервые показана, а не вместе с формой входа. */
export function LazyJournal() {
  return (
    <Suspense fallback={<Skeleton variant="rounded" height={480} />}>
      <JournalContainer />
    </Suspense>
  );
}
