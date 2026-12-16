import type { Metadata } from "next";
import { ProtectedPage } from "@/core/ProtectedPage";
import { SettingsContainer } from "@/features/settings";
import { MockControls } from "@/mocks/MockControls";
import { env } from "@/shared/config/env";
import { PageHeader } from "@/shared/ui/PageHeader";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Настройки" };

export default function SettingsPage() {
  return (
    <ProtectedPage>
      <PageHeader title="Настройки" description="Внешний вид и обновление данных." />
      <div className={styles.panels}>
        <SettingsContainer />
        {env.apiMode === "mock" && <MockControls />}
      </div>
    </ProtectedPage>
  );
}
