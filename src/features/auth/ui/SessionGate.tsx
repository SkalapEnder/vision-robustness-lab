"use client";

import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import { selectAuthStatus } from "../model/authSlice";

interface SessionGateProps {
  children: ReactNode;
  /** Что показать тому, кто не вошёл. */
  fallback?: ReactNode;
}

/**
 * Показывает содержимое только после входа. Это удобство, а не защита:
 * данные защищает сервер, который без токена отвечает 401.
 */
export function SessionGate({ children, fallback = null }: SessionGateProps) {
  const status = useSelector(selectAuthStatus);
  if (status === "restoring") return null;
  return status === "active" ? children : fallback;
}
