import { useEffect, useState } from "react";
import { useApi } from "@/shared/api/ApiContext";
import { fetchFrame } from "../api/eventsApi";

/**
 * Загружает кадр через API-клиент: тег <img> и Image не умеют передавать токен.
 * Картинка не хранится в Redux, потому что это не сериализуемые данные.
 */
export function useFrameImage(frameId: string) {
  const api = useApi();
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [isFailed, setIsFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      const blob = await fetchFrame(api, frameId, controller.signal);
      const url = URL.createObjectURL(blob);
      try {
        const loaded = new Image();
        loaded.src = url;
        await loaded.decode();
        if (!controller.signal.aborted) setImage(loaded);
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    load().catch(() => {
      if (!controller.signal.aborted) setIsFailed(true);
    });
    return () => controller.abort();
  }, [api, frameId]);

  return { image, isFailed };
}
