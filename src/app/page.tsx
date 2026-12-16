import type { Metadata } from "next";
import { ProtectedPage } from "@/core/ProtectedPage";
import { MonitoringContainer } from "@/features/monitoring";
import { PageHeader } from "@/shared/ui/PageHeader";

// Шаблон заголовка из layout действует только на вложенные маршруты.
export const metadata: Metadata = { title: { absolute: "Мониторинг | Vision Robustness Lab" } };

export default function MonitoringPage() {
  return (
    <ProtectedPage>
      <PageHeader title="Мониторинг" description="События с камер, новые сверху." />
      <MonitoringContainer />
    </ProtectedPage>
  );
}
