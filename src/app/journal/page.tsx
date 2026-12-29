import type { Metadata } from "next";
import { ProtectedPage } from "@/core/ProtectedPage";
import { JournalContainer } from "@/features/journal";
import { PageHeader } from "@/shared/ui/PageHeader";

export const metadata: Metadata = { title: "Журнал" };

export default function JournalPage() {
  return (
    <ProtectedPage>
      <PageHeader title="Журнал" description="Все события сервера: поиск, сортировка и сводка." />
      <JournalContainer />
    </ProtectedPage>
  );
}
