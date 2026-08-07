/** Draw an image with a cover fit. The caller supplies any required clipping. */
export function drawCoverImage(
  context: CanvasRenderingContext2D,
  image: CanvasImageSource,
  destinationX: number,
  destinationY: number,
  destinationWidth: number,
  destinationHeight: number,
): void {
  const sourceSize = getSourceSize(image);
  if (!sourceSize || destinationWidth <= 0 || destinationHeight <= 0) {
    return;
  }

  const scale = Math.max(
    destinationWidth / sourceSize.width,
    destinationHeight / sourceSize.height,
  );
  const width = sourceSize.width * scale;
  const height = sourceSize.height * scale;

  context.drawImage(
    image,
    destinationX + (destinationWidth - width) / 2,
    destinationY + (destinationHeight - height) / 2,
    width,
    height,
  );
}

function getSourceSize(image: CanvasImageSource): { width: number; height: number } | undefined {
  if (image instanceof HTMLImageElement) {
    return image.naturalWidth > 0 && image.naturalHeight > 0
      ? { width: image.naturalWidth, height: image.naturalHeight }
      : undefined;
  }
  if (image instanceof HTMLVideoElement) {
    return image.videoWidth > 0 && image.videoHeight > 0
      ? { width: image.videoWidth, height: image.videoHeight }
      : undefined;
  }
  if (image instanceof HTMLCanvasElement) {
    return { width: image.width, height: image.height };
  }
  if (image instanceof ImageBitmap) {
    return { width: image.width, height: image.height };
  }
  if (image instanceof OffscreenCanvas) {
    return { width: image.width, height: image.height };
  }

  return undefined;
}
