import type { Metadata } from "next";
import { MetricsContainer } from "@/features/metrics";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Метрики" };

export default function MetricsPage() {
  return (
    <>
      <PageHeader
        title="Метрики"
        description="Скорость моделей и устойчивость к визуальным искажениям."
      />
      <MetricsContainer />
    </>
  );
}
