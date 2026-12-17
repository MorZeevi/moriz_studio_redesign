export const MEDIA_WIDTHS = [
  320, 640, 750, 1080, 1200, 1600, 1920, 2400,
] as const;
const CARD_WIDTHS = [320, 480, 640, 750, 1024, 1200, 1600, 1920] as const;
type MediaPreset = "card";

function mediaWidths(preset?: MediaPreset): readonly number[] {
  return preset === "card" ? CARD_WIDTHS : MEDIA_WIDTHS;
}

export function transformableMedia(src: string) {
  return /^\/media\/[a-f0-9-]+\/[a-f0-9-]+\.(png|jpe?g|webp|avif)$/i.test(src);
}
export function mediaVariant(src: string, width: number, preset?: MediaPreset) {
  if (!transformableMedia(src)) return src;
  const widths = mediaWidths(preset);
  const size = widths.find((value) => value >= width) ?? widths.at(-1);
  return `${src}?w=${size}${preset ? `&preset=${preset}` : ""}`;
}
export function mediaSrcSet(src: string, preset?: MediaPreset) {
  return transformableMedia(src)
    ? mediaWidths(preset)
        .map((width) => `${mediaVariant(src, width, preset)} ${width}w`)
        .join(", ")
    : undefined;
}
export function parseMediaWidth(
  value: string | null,
  preset?: MediaPreset,
): number | null {
  if (value === null) return null;
  if (!mediaWidths(preset).some((width) => String(width) === value))
    throw new Error("Unsupported media width");
  return Number(value);
}

export function parseMediaTransform(params: URLSearchParams) {
  const preset = params.get("preset");
  if (preset !== null && preset !== "card")
    throw new Error("Unsupported media preset");
  const width = parseMediaWidth(params.get("w"), preset ?? undefined);
  if (preset && width === null) throw new Error("Missing media width");
  return { width, quality: preset === "card" ? 70 : 80 };
}
