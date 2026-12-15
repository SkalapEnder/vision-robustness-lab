"use client";

import Skeleton from "@mui/material/Skeleton";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { LoadError } from "@/shared/ui/LoadError";
import { Panel } from "@/shared/ui/Panel";
import { useMetrics } from "../hooks/useMetrics";
import { selectRobustnessRows, selectSeverity, severityChanged } from "../model/metricsSlice";
import styles from "./MetricsContainer.module.css";
import { RobustnessMap } from "./RobustnessMap";
import { SummaryTiles } from "./SummaryTiles";

export function MetricsContainer() {
  const dispatch = useAppDispatch();
  const { summary, robustness, retrySummary, retryRobustness } = useMetrics();
  const severity = useSelector(selectSeverity);
  const rows = useSelector(selectRobustnessRows);

  return (
    <div className={styles.layout}>
      {summary.error && <LoadError message={summary.error.message} onRetry={retrySummary} />}
      {(summary.data || !summary.error) && <SummaryTiles summary={summary.data} />}

      <Panel
        title="Карта устойчивости"
        description="Какую долю точности mAP@0.5 теряет модель на искажённых кадрах по сравнению с чистыми. Шкала цвета приведена под таблицей."
      >
        {robustness.error && (
          <LoadError message={robustness.error.message} onRetry={retryRobustness} />
        )}
        {rows && (
          <RobustnessMap
            rows={rows}
            severity={severity}
            isSynthetic={robustness.data?.is_synthetic ?? false}
            onSeverityChange={(value) => dispatch(severityChanged(value))}
          />
        )}
        {!rows && !robustness.error && <Skeleton variant="rounded" height={280} />}
      </Panel>
    </div>
  );
}
