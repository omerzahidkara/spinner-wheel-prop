import {
  MAX_WHEEL_PERCENTAGE,
  OUTER_NUMBER_BAND_RATIO,
  POINTER_ANGLE_RADIANS,
} from "../contracts/constants";
import type { ImageResolver, WheelItem } from "../contracts/types";
import { getWheelColor } from "./colorPalette";
import { drawCoverImage } from "./imageFit";

const FULL_CIRCLE = Math.PI * 2;
const SECTOR_BORDER_WIDTH = 3;
const BAND_BORDER_WIDTH = 1.25;

interface RenderSector {
  item?: WheelItem;
  index?: number;
  startAngle: number;
  endAngle: number;
  isPass: boolean;
}

/**
 * Draws the complete wheel at a given clockwise rotation in radians.
 * Rotation zero keeps the first sector's start aligned with the fixed
 * 12-o'clock pointer convention from the shared constants.
 */
export function renderWheel(
  canvas: HTMLCanvasElement,
  items: readonly WheelItem[],
  rotation: number,
  imageResolver: ImageResolver,
): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  const size = resizeCanvas(canvas);
  if (size <= 0) return;

  const center = size / 2;
  const radius = Math.max(0, center - SECTOR_BORDER_WIDTH / 2);
  const innerRadius = radius * (1 - OUTER_NUMBER_BAND_RATIO);
  const sectors = createSectors(items, rotation);

  context.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);
  context.clearRect(0, 0, size, size);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);

  for (const sector of sectors) {
    drawSector(context, center, center, radius, sector, items.length > 4, imageResolver);
  }

  for (const sector of sectors) {
    strokeArc(context, center, center, innerRadius, sector.startAngle, sector.endAngle, BAND_BORDER_WIDTH);
  }

  for (const sector of sectors) {
    strokeSectorOutline(context, center, center, radius, sector.startAngle, sector.endAngle);
  }

  for (const sector of sectors) {
    if (sector.item && sector.index !== undefined) {
      drawNumber(context, center, center, innerRadius, radius, sector, sector.index + 1);
    }
  }
}

function resizeCanvas(canvas: HTMLCanvasElement): number {
  const bounds = canvas.getBoundingClientRect();
  const cssSize = Math.floor(Math.min(bounds.width, bounds.height || bounds.width));
  if (cssSize <= 0) return 0;

  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const pixelSize = Math.round(cssSize * dpr);
  if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
  }
  return cssSize;
}

function createSectors(items: readonly WheelItem[], rotation: number): RenderSector[] {
  const clampedPercentages = items.map((item) => Math.max(0, Math.min(MAX_WHEEL_PERCENTAGE, item.percentage)));
  const assigned = Math.min(MAX_WHEEL_PERCENTAGE, clampedPercentages.reduce((total, value) => total + value, 0));
  const sectors: RenderSector[] = [];
  let cursor = POINTER_ANGLE_RADIANS + rotation;

  items.forEach((item, index) => {
    const percentage = clampedPercentages[index];
    if (percentage <= 0) return;
    const endAngle = cursor + (percentage / MAX_WHEEL_PERCENTAGE) * FULL_CIRCLE;
    sectors.push({ item, index, startAngle: cursor, endAngle, isPass: false });
    cursor = endAngle;
  });

  const passPercentage = MAX_WHEEL_PERCENTAGE - assigned;
  if (passPercentage > 0) {
    sectors.push({
      startAngle: cursor,
      endAngle: cursor + (passPercentage / MAX_WHEEL_PERCENTAGE) * FULL_CIRCLE,
      isPass: true,
    });
  }
  return sectors;
}

function drawSector(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  sector: RenderSector,
  isDenseMode: boolean,
  imageResolver: ImageResolver,
): void {
  context.save();
  sectorPath(context, centerX, centerY, radius, sector.startAngle, sector.endAngle);
  context.clip();

  if (sector.isPass) {
    context.fillStyle = "#ffffff";
    context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
  } else if (sector.item) {
    const image = !isDenseMode && sector.item.imageKey
      ? imageResolver(sector.item.imageKey)
      : undefined;
    if (image) {
      drawCoverImage(context, image, centerX - radius, centerY - radius, radius * 2, radius * 2);
    } else {
      context.fillStyle = isDenseMode ? getWheelColor(sector.index ?? 0) : "#d9e5ea";
      context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
      if (!isDenseMode) drawFallbackName(context, centerX, centerY, radius, sector);
    }
  }
  context.restore();

  if (!sector.isPass) {
    context.save();
    ringSectorPath(context, centerX, centerY, radius * (1 - OUTER_NUMBER_BAND_RATIO), radius, sector.startAngle, sector.endAngle);
    context.fillStyle = "#111111";
    context.fill();
    context.restore();
  }
}

function drawFallbackName(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  sector: RenderSector,
): void {
  if (!sector.item) return;
  const angle = (sector.startAngle + sector.endAngle) / 2;
  const labelRadius = radius * 0.42;
  context.save();
  context.fillStyle = "#111111";
  context.font = `600 ${Math.max(12, radius * 0.095)}px system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(ellipsize(sector.item.name, 18), centerX + Math.cos(angle) * labelRadius, centerY + Math.sin(angle) * labelRadius, radius * 1.15);
  context.restore();
}

function drawNumber(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  sector: RenderSector,
  value: number,
): void {
  const angle = (sector.startAngle + sector.endAngle) / 2;
  const labelRadius = (innerRadius + outerRadius) / 2;
  context.save();
  context.fillStyle = "#ffffff";
  context.font = `700 ${Math.max(12, outerRadius * 0.11)}px system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(String(value), centerX + Math.cos(angle) * labelRadius, centerY + Math.sin(angle) * labelRadius);
  context.restore();
}

function strokeArc(context: CanvasRenderingContext2D, x: number, y: number, radius: number, start: number, end: number, lineWidth: number): void {
  context.save();
  context.beginPath();
  context.arc(x, y, radius, start, end);
  context.strokeStyle = "#111111";
  context.lineWidth = lineWidth;
  context.stroke();
  context.restore();
}

function strokeSectorOutline(context: CanvasRenderingContext2D, x: number, y: number, radius: number, start: number, end: number): void {
  context.save();
  sectorPath(context, x, y, radius, start, end);
  context.strokeStyle = "#111111";
  context.lineWidth = SECTOR_BORDER_WIDTH;
  context.stroke();
  context.restore();
}

function sectorPath(context: CanvasRenderingContext2D, x: number, y: number, radius: number, start: number, end: number): void {
  context.beginPath();
  context.moveTo(x, y);
  context.arc(x, y, radius, start, end);
  context.closePath();
}

function ringSectorPath(context: CanvasRenderingContext2D, x: number, y: number, innerRadius: number, outerRadius: number, start: number, end: number): void {
  context.beginPath();
  context.arc(x, y, outerRadius, start, end);
  context.arc(x, y, innerRadius, end, start, true);
  context.closePath();
}

function ellipsize(value: string, maxLength: number): string {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}
