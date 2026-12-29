import type { components } from "./schema";

type Schemas = components["schemas"];

export type Camera = Schemas["Camera"];
export type Detection = Schemas["Detection"];
export type Distortion = Schemas["Distortion"];
export type EventJournal = Schemas["EventJournal"];
export type EventPage = Schemas["EventPage"];
export type Frame = Schemas["Frame"];
export type LoginRequest = Schemas["LoginRequest"];
export type LoginResponse = Schemas["LoginResponse"];
export type MetricsSummary = Schemas["MetricsSummary"];
export type ModelResult = Schemas["ModelResult"];
export type MonitoringEvent = Schemas["Event"];
export type RobustnessReport = Schemas["RobustnessReport"];
export type User = Schemas["User"];
