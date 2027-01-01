import { Easing, interpolate } from "remotion";
import { CameraKeyframe } from "./types";

export function getCameraState(frame: number, keyframes: CameraKeyframe[]) {
  if (keyframes.length === 0) {
    return { x: 0, y: 0, zoom: 1 };
  }
  if (frame <= keyframes[0].frame) {
    return { x: keyframes[0].x, y: keyframes[0].y, zoom: keyframes[0].zoom };
  }
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) {
    return { x: last.x, y: last.y, zoom: last.zoom };
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        zoom: a.zoom + (b.zoom - a.zoom) * t,
      };
    }
  }
  return { x: last.x, y: last.y, zoom: last.zoom };
}
