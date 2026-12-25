import { ComponentRef } from "react";
import { View } from "react-native";
import { SharedValue } from "react-native-reanimated";

export type ViewRef = ComponentRef<typeof View>;

export interface ViewerImage {
  uri: string;
  /** Shown under the image and read by screen readers. */
  label?: string;
}

export interface Size {
  width: number;
  height: number;
}

/** A place on the screen. */
export interface Rect extends Size {
  x: number;
  y: number;
}

/** How far an image is zoomed and moved from the middle of the screen. */
export interface Zoom {
  scale: SharedValue<number>;
  x: SharedValue<number>;
  y: SharedValue<number>;
}
