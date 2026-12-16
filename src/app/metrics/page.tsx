import type { Metadata } from "next";
import { ProtectedPage } from "@/core/ProtectedPage";
import { MetricsContainer } from "@/features/metrics";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Метрики" };

export default function MetricsPage() {
  return (
    <ProtectedPage>
      <PageHeader
        title="Метрики"
        description="Скорость моделей и устойчивость к визуальным искажениям."
      />
      <MetricsContainer />
    </ProtectedPage>
  );
}
