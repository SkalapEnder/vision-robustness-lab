import type { ReactNode } from "react";
import Chip from "@mui/material/Chip";
import { SessionGate, UserMenu } from "@/features/auth";
import { NotificationCenter } from "@/features/notifications";
import { env } from "@/shared/config/env";
import styles from "./AppShell.module.css";
import { Navigation } from "./Navigation";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <span className={styles.brand}>Vision Robustness Lab</span>
        <SessionGate>
          <Navigation />
        </SessionGate>
        <div className={styles.actions}>
          {env.apiMode === "mock" && (
            <Chip size="small" variant="outlined" label="Синтетические данные" />
          )}
          <SessionGate>
            <NotificationCenter />
            <UserMenu />
          </SessionGate>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </>
  );
}
