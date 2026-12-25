import { Size } from "./types";

export const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.min(Math.max(value, min), max);
};

export const mix = (from: number, to: number, amount: number) => {
  "worklet";
  return from + (to - from) * amount;
};

/** Gets heavier the further a value is pulled out of its limits. */
export const rubberBand = (
  value: number,
  min: number,
  max: number,
  room: number,
) => {
  "worklet";
  const limited = clamp(value, min, max);
  const over = Math.abs(value - limited);

  return (
    limited +
    Math.sign(value - limited) * room * (1 - 1 / ((over * 0.6) / room + 1))
  );
};

/** The largest size of the image that is completely on the screen. */
export const getFittedSize = (image: Size, screen: Size): Size => {
  const scale = Math.min(
    screen.width / image.width,
    screen.height / image.height,
  );

  return { width: image.width * scale, height: image.height * scale };
};

/** How far a zoomed image can move before the screen shows past its edge. */
export const getLimit = (imageLength: number, scale: number, room: number) => {
  "worklet";
  return Math.max((imageLength * scale - room) / 2, 0);
};
