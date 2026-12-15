import type { ReactNode } from "react";
import Chip from "@mui/material/Chip";
import { NotificationCenter } from "@/features/notifications";
import { env } from "@/shared/config/env";
import styles from "./AppShell.module.css";
import { Navigation } from "./Navigation";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <span className={styles.brand}>Vision Robustness Lab</span>
        <Navigation />
        <div className={styles.actions}>
          {env.apiMode === "mock" && (
            <Chip size="small" variant="outlined" label="Синтетические данные" />
          )}
          <NotificationCenter />
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </>
  );
}
