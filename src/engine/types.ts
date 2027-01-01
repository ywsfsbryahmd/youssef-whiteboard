export interface StrokeItem {
  d: string;
  color?: string;
  width?: number;
  durationFrames: number;
  gapAfterFrames?: number;
}

export interface FillItem {
  d: string;
  color: string;
  opacity?: number;
}

export interface WhiteboardObject {
  id: string;
  startFrame: number;
  x: number;
  y: number;
  scale?: number;
  strokes: StrokeItem[];
  fills?: FillItem[];
  label?: {
    text: string;
    subtext?: string;
    x: number;
    y: number;
    fontSize?: number;
    color?: string;
  };
}

export interface CameraKeyframe {
  frame: number;
  x: number;
  y: number;
  zoom: number;
}

export interface CaptionItem {
  startSec: number;
  endSec: number;
  text: string;
  accentColor?: string;
}
