import type { Detection, Distortion, MonitoringEvent } from "@/shared/api/types";

const WIDTH = 1280;
const HEIGHT = 720;

function drawObject({ label, box }: Detection) {
  const x = box[0] * WIDTH;
  const y = box[1] * HEIGHT;
  const w = box[2] * WIDTH;
  const h = box[3] * HEIGHT;

  if (label === "person") {
    return `<circle cx="${x + w / 2}" cy="${y + h * 0.13}" r="${h * 0.12}" fill="#d9b08c"/>
      <rect x="${x + w * 0.15}" y="${y + h * 0.26}" width="${w * 0.7}" height="${h * 0.42}" rx="14" fill="#8c3b3b"/>
      <rect x="${x + w * 0.22}" y="${y + h * 0.66}" width="${w * 0.22}" height="${h * 0.34}" fill="#26303f"/>
      <rect x="${x + w * 0.56}" y="${y + h * 0.66}" width="${w * 0.22}" height="${h * 0.34}" fill="#26303f"/>`;
  }
  const wheel = h * (label === "bicycle" ? 0.28 : 0.16);
  const body =
    label === "bicycle"
      ? `<path d="M${x + w * 0.22} ${y + h * 0.72} L${x + w * 0.45} ${y + h * 0.3} L${x + w * 0.78} ${y + h * 0.72} Z" fill="none" stroke="#2f7d4f" stroke-width="8"/>`
      : `<rect x="${x}" y="${y + h * 0.4}" width="${w}" height="${h * 0.45}" rx="12" fill="#c9d3dd"/>
         <rect x="${x + w * 0.2}" y="${y}" width="${w * 0.55}" height="${h * 0.5}" rx="14" fill="#93a7b8"/>`;
  return `${body}
    <circle cx="${x + w * 0.22}" cy="${y + h - wheel}" r="${wheel}" fill="#1c1f24"/>
    <circle cx="${x + w * 0.78}" cy="${y + h - wheel}" r="${wheel}" fill="#1c1f24"/>`;
}

const sceneFilter: Partial<Record<Distortion, string>> = {
  blur: `<filter id="scene"><feGaussianBlur stdDeviation="7"/></filter>`,
  jpeg: `<filter id="scene"><feComponentTransfer>
    <feFuncR type="discrete" tableValues="0 .2 .4 .6 .8 1"/>
    <feFuncG type="discrete" tableValues="0 .2 .4 .6 .8 1"/>
    <feFuncB type="discrete" tableValues="0 .2 .4 .6 .8 1"/>
  </feComponentTransfer></filter>`,
};

const overlay: Partial<Record<Distortion, string>> = {
  fog: `<rect width="100%" height="100%" fill="#e3e7ea" opacity=".62"/>`,
  darkness: `<rect width="100%" height="100%" fill="#04060a" opacity=".72"/>`,
  noise: `<filter id="noise"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/></filter>
    <rect width="100%" height="100%" filter="url(#noise)" opacity=".55"/>`,
};

/** Условная сцена вместо кадра с камеры: объекты стоят там, где их нашла модель. */
export function renderFrame(event: MonitoringEvent, distortion: Distortion | null): string {
  const objects = (event.recheck?.result ?? event.edge).detections.map(drawObject).join("");
  const filter = distortion ? sceneFilter[distortion] : undefined;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    ${filter ?? ""}
    <g${filter ? ' filter="url(#scene)"' : ""}>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#8fa3b3"/>
      <rect y="170" width="${WIDTH}" height="160" fill="#6d7a72"/>
      <rect y="330" width="${WIDTH}" height="390" fill="#565b61"/>
      <path d="M240 330 L120 720 M640 330 V720 M1040 330 L1160 720" stroke="#d8d8d0" stroke-width="6"/>
      ${objects}
    </g>
    ${(distortion && overlay[distortion]) ?? ""}
  </svg>`;
}
