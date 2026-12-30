"use client";

import { LoadError } from "@/shared/ui/LoadError";

/** Сюда попадает и сбой при скачивании части кода, поэтому помогает только полная перезагрузка. */
export default function PageError() {
  return (
    <LoadError
      message="Не удалось показать страницу. Проверьте соединение и попробуйте ещё раз."
      onRetry={() => window.location.reload()}
    />
  );
}
