import type { ReactNode } from "react";
import { LoginContainer, SessionGate } from "@/features/auth";
import { DemoAccounts } from "@/mocks/DemoAccounts";
import { env } from "@/shared/config/env";

/**
 * Содержимое страницы для тех, кто вошёл, остальным форма входа.
 * Ставится внутри страницы, а не в layout: если layout не рисует children,
 * Next.js не может проверить, что переход на страницу мгновенный.
 */
export function ProtectedPage({ children }: { children: ReactNode }) {
  return (
    <SessionGate fallback={<LoginContainer hint={env.apiMode === "mock" && <DemoAccounts />} />}>
      {children}
    </SessionGate>
  );
}
