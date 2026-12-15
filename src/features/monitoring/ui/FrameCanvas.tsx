import { useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import type { Frame, ModelResult } from "@/shared/api/types";
import { formatPercent } from "@/shared/lib/format";
import { getObjectLabel } from "../model/labels";
import { detectionStyles } from "./detectionStyles";
import styles from "./FrameCanvas.module.css";

interface FrameCanvasProps {
  frame: Frame;
  url: string;
  edge: ModelResult;
  full: ModelResult | null;
}

const FONT_SIZE = 26;
const LABEL_HEIGHT = FONT_SIZE + 8;

function drawResult(
  context: CanvasRenderingContext2D,
  { width, height }: Frame,
  result: ModelResult,
  source: keyof typeof detectionStyles,
) {
  const { color, dash } = detectionStyles[source];
  context.font = `600 ${FONT_SIZE}px sans-serif`;
  context.textBaseline = "top";
  context.lineWidth = 5;

  for (const { label, confidence, box } of result.detections) {
    const [x, y, w, h] = [box[0] * width, box[1] * height, box[2] * width, box[3] * height];
    context.strokeStyle = color;
    context.setLineDash(dash);
    context.strokeRect(x, y, w, h);

    // Подпись сжатой модели стоит над рамкой, полной под ней, поэтому они не перекрываются.
    const text = `${getObjectLabel(label)} ${formatPercent(confidence)}`;
    const textWidth = context.measureText(text).width + 12;
    const textX = Math.min(x, width - textWidth);
    const textY =
      source === "edge"
        ? Math.max(0, y - LABEL_HEIGHT - 4)
        : Math.min(y + h + 4, height - LABEL_HEIGHT);
    context.fillStyle = "rgba(11, 11, 11, 0.82)";
    context.fillRect(textX, textY, textWidth, LABEL_HEIGHT);
    context.fillStyle = "#ffffff";
    context.fillText(text, textX + 6, textY + 5);
  }
}

export function FrameCanvas({ frame, url, edge, full }: FrameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isFailed, setIsFailed] = useState(false);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const context = canvasRef.current?.getContext("2d");
      if (!context) return;
      context.clearRect(0, 0, frame.width, frame.height);
      context.drawImage(image, 0, 0, frame.width, frame.height);
      drawResult(context, frame, edge, "edge");
      if (full) drawResult(context, frame, full, "full");
    };
    image.onerror = () => setIsFailed(true);
    image.src = url;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [frame, url, edge, full]);

  if (isFailed) return <Alert severity="error">Не удалось загрузить кадр.</Alert>;

  return (
    <canvas
      ref={canvasRef}
      width={frame.width}
      height={frame.height}
      className={styles.canvas}
      role="img"
      aria-label="Кадр с рамками найденных объектов, список объектов приведён ниже"
    />
  );
}
