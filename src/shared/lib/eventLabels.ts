import type { MonitoringEvent } from "@/shared/api/types";

const objectLabels: Record<string, string> = {
  person: "человек",
  car: "машина",
  truck: "грузовик",
  bicycle: "велосипед",
};

type AlarmStatus = NonNullable<MonitoringEvent["alarm"]>["status"];

export const alarmLabels: Record<AlarmStatus, string> = {
  new: "Новая тревога",
  confirmed: "Тревога подтверждена",
  rejected: "Тревога отклонена",
};

/** Модель может вернуть класс без перевода, тогда показываем его как есть. */
export const getObjectLabel = (label: string) => objectLabels[label] ?? label;
