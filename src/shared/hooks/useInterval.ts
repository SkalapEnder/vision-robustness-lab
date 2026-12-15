import { useEffect, useEffectEvent } from "react";

/** Вызывает callback каждые delayMs. При delayMs = null и в скрытой вкладке не работает. */
export function useInterval(callback: () => void, delayMs: number | null) {
  const tick = useEffectEvent(() => {
    if (document.visibilityState === "visible") callback();
  });

  useEffect(() => {
    if (delayMs === null) return;
    const timer = setInterval(() => tick(), delayMs);
    return () => clearInterval(timer);
  }, [delayMs]);
}
