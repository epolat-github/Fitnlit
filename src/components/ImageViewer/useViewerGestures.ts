import {
  useExclusiveGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import {
  cancelAnimation,
  interpolate,
  SharedValue,
  useSharedValue,
  withDecay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Size, Zoom } from "./types";
import { clamp, getLimit, rubberBand } from "./utils";
import { useHaptics } from "../../hooks/useHaptics";

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
/** Letting go of an image pinched smaller than this closes it. */
const CLOSING_SCALE = 0.8;
const CLOSING_DISTANCE = 110;
const CLOSING_VELOCITY = 900;
const PAGE_VELOCITY = 500;

const SPRING = { mass: 1, stiffness: 260, damping: 30 };
const PAGE_SPRING = { ...SPRING, overshootClamping: true };

type PanMode = "none" | "image" | "pages" | "close" | "ignored";

interface ViewerGesturesOptions {
  screen: Size;
  /** From the start of one page to the next. */
  pageStride: number;
  fittedSizes: Size[];
  zooms: Zoom[];
  activeIndex: SharedValue<number>;
  pagesX: SharedValue<number>;
  backdrop: SharedValue<number>;
  /** Off while the viewer opens and closes. */
  isReady: SharedValue<boolean>;
  onIndexChange: (index: number) => void;
  /** The pages have stopped moving. */
  onSettle: (index: number) => void;
  onTap: () => void;
  onClose: () => void;
}

/**
 * One set of gestures for the whole screen. A finger moves a zoomed image, and
 * the pages once the image is at its edge; otherwise it changes the page or
 * pulls the image away to close it.
 */
export const useViewerGestures = ({
  screen,
  pageStride,
  fittedSizes,
  zooms,
  activeIndex,
  pagesX,
  backdrop,
  isReady,
  onIndexChange,
  onSettle,
  onTap,
  onClose,
}: ViewerGesturesOptions) => {
  const { runImpactHaptic } = useHaptics();
  const lastIndex = zooms.length - 1;

  const panMode = useSharedValue<PanMode>("none");
  const isPinching = useSharedValue(false);
  const willClose = useSharedValue(false);
  // where the finger has brought things, before the limits hold them back
  const raw = useSharedValue({ x: 0, y: 0, pages: 0 });
  const grab = useSharedValue({ x: 0, y: 0 });
  const pinchStart = useSharedValue({
    scale: 1,
    x: 0,
    y: 0,
    focalX: 0,
    focalY: 0,
  });
  const focal = useSharedValue({ x: 0, y: 0 });

  const settle = (index: number, scale: number, x: number, y: number) => {
    "worklet";
    const zoom = zooms[index];
    const { width, height } = fittedSizes[index];
    const limitX = getLimit(width, scale, screen.width);
    const limitY = getLimit(height, scale, screen.height);

    zoom.scale.value = withSpring(scale, PAGE_SPRING);
    zoom.x.value = withSpring(clamp(x, -limitX, limitX), PAGE_SPRING);
    zoom.y.value = withSpring(clamp(y, -limitY, limitY), PAGE_SPRING);
    backdrop.value = withTiming(1, { duration: 200 });
  };

  const goToPage = (index: number, velocity: number) => {
    "worklet";
    const previousIndex = activeIndex.value;

    pagesX.value = withSpring(
      -index * pageStride,
      { ...PAGE_SPRING, velocity },
      (isFinished) => {
        if (isFinished) scheduleOnRN(onSettle, index);
      },
    );

    if (index === previousIndex) return;

    settle(previousIndex, 1, 0, 0);
    activeIndex.value = index;
    scheduleOnRN(onIndexChange, index);
  };

  /** Where the pages go when a finger lets them go. */
  const getNextIndex = (offset: number, velocity: number) => {
    "worklet";
    const isFar = Math.abs(offset) > screen.width * 0.35;
    const isFast =
      Math.abs(velocity) > PAGE_VELOCITY &&
      Math.sign(velocity) === Math.sign(offset);

    if (!isFar && !isFast) return activeIndex.value;

    return clamp(activeIndex.value - Math.sign(offset), 0, lastIndex);
  };

  const pan = usePanGesture({
    minDistance: 8,
    averageTouches: true,
    onActivate: () => {
      "worklet";
      panMode.value = "none";
    },
    onUpdate: (event) => {
      "worklet";
      if (!isReady.value) {
        panMode.value = "ignored";
        return;
      }

      if (isPinching.value) {
        // the finger that stays after a pinch only moves a zoomed image
        panMode.value = "ignored";
        return;
      }

      const index = activeIndex.value;
      const zoom = zooms[index];
      const scale = zoom.scale.value;

      if (panMode.value === "ignored") {
        if (scale <= 1.01) return;
        panMode.value = "none";
      }

      if (panMode.value === "none") {
        cancelAnimation(zoom.x);
        cancelAnimation(zoom.y);
        cancelAnimation(pagesX);
        raw.value = {
          x: zoom.x.value,
          y: zoom.y.value,
          pages: pagesX.value + index * pageStride,
        };
        grab.value = {
          x: event.x - event.translationX - screen.width / 2,
          y: event.y - event.translationY - screen.height / 2,
        };
        willClose.value = false;

        if (scale > 1.01) panMode.value = "image";
        else if (
          Math.abs(event.translationX) > Math.abs(event.translationY) ||
          Math.abs(raw.value.pages) > 1
        ) {
          panMode.value = "pages";
        } else panMode.value = "close";
      }

      const next = {
        x: raw.value.x + event.changeX,
        y: raw.value.y + event.changeY,
        pages: raw.value.pages,
      };

      if (panMode.value === "image") {
        const { width, height } = fittedSizes[index];
        const limitX = getLimit(width, scale, screen.width);
        const limitY = getLimit(height, scale, screen.height);

        // what the image cannot move any more moves the pages
        const x = clamp(next.x, -limitX, limitX);

        next.pages = next.x - x;
        zoom.x.value = x;
        zoom.y.value = rubberBand(next.y, -limitY, limitY, 80);
      }

      if (panMode.value === "pages") {
        next.pages = raw.value.pages + event.changeX;
      }

      if (panMode.value === "close") {
        const distance = Math.abs(event.translationY);
        const nextScale = interpolate(
          distance,
          [0, screen.height * 0.6],
          [1, 0.55],
          "clamp",
        );

        // the same point of the image stays under the finger
        zoom.scale.value = nextScale;
        zoom.x.value = event.translationX + grab.value.x * (1 - nextScale);
        zoom.y.value = event.translationY + grab.value.y * (1 - nextScale);
        backdrop.value = interpolate(
          distance,
          [0, screen.height * 0.4],
          [1, 0.25],
          "clamp",
        );

        const isFar = distance > CLOSING_DISTANCE;

        if (isFar !== willClose.value) {
          willClose.value = isFar;
          if (isFar) scheduleOnRN(runImpactHaptic, "Light");
        }
      } else {
        pagesX.value = rubberBand(
          next.pages - index * pageStride,
          -lastIndex * pageStride,
          0,
          120,
        );
      }

      raw.value = next;
    },
    onDeactivate: (event) => {
      "worklet";
      if (!isReady.value || isPinching.value) return;

      const index = activeIndex.value;
      const zoom = zooms[index];

      if (panMode.value === "pages") {
        goToPage(
          getNextIndex(raw.value.pages, event.velocityX),
          event.velocityX,
        );
      }

      if (panMode.value === "close") {
        const isFast =
          Math.abs(event.velocityY) > CLOSING_VELOCITY &&
          Math.sign(event.velocityY) === Math.sign(event.translationY);
        const isFar = Math.abs(event.translationY) > CLOSING_DISTANCE;
        const isComingBack =
          Math.abs(event.velocityY) > 200 &&
          Math.sign(event.velocityY) !== Math.sign(event.translationY);

        if (isFast || (isFar && !isComingBack)) scheduleOnRN(onClose);
        else settle(index, 1, 0, 0);
      }

      if (panMode.value === "image") {
        const nextIndex =
          raw.value.pages === 0
            ? index
            : getNextIndex(raw.value.pages, event.velocityX);

        goToPage(nextIndex, raw.value.pages === 0 ? 0 : event.velocityX);
        if (nextIndex !== index) return;

        const { width, height } = fittedSizes[index];
        const limitX = getLimit(width, zoom.scale.value, screen.width);
        const limitY = getLimit(height, zoom.scale.value, screen.height);

        zoom.x.value = withDecay({
          velocity: event.velocityX,
          clamp: [-limitX, limitX],
        });
        zoom.y.value =
          Math.abs(zoom.y.value) > limitY
            ? withSpring(clamp(zoom.y.value, -limitY, limitY), PAGE_SPRING)
            : withDecay({
                velocity: event.velocityY,
                clamp: [-limitY, limitY],
              });
      }
    },
    onFinalize: () => {
      "worklet";
      panMode.value = "none";
    },
  });

  const pinch = usePinchGesture({
    onActivate: (event) => {
      "worklet";
      if (!isReady.value) return;

      const zoom = zooms[activeIndex.value];

      cancelAnimation(zoom.scale);
      cancelAnimation(zoom.x);
      cancelAnimation(zoom.y);
      isPinching.value = true;
      focal.value = {
        x: event.focalX - screen.width / 2,
        y: event.focalY - screen.height / 2,
      };
      pinchStart.value = {
        scale: zoom.scale.value,
        x: zoom.x.value,
        y: zoom.y.value,
        focalX: focal.value.x,
        focalY: focal.value.y,
      };
      goToPage(activeIndex.value, 0);
    },
    onUpdate: (event) => {
      "worklet";
      // the middle of the fingers jumps when one of them is lifted
      if (!isPinching.value || event.numberOfPointers < 2) return;

      const zoom = zooms[activeIndex.value];
      const start = pinchStart.value;
      const wanted = start.scale * event.scale;
      const scale =
        wanted > MAX_SCALE
          ? MAX_SCALE * (wanted / MAX_SCALE) ** 0.3
          : wanted < 1
            ? Math.max(wanted ** 0.75, 0.4)
            : wanted;

      focal.value = {
        x: event.focalX - screen.width / 2,
        y: event.focalY - screen.height / 2,
      };

      // the point between the fingers stays there
      const ratio = scale / start.scale;

      zoom.scale.value = scale;
      zoom.x.value = focal.value.x - (start.focalX - start.x) * ratio;
      zoom.y.value = focal.value.y - (start.focalY - start.y) * ratio;
      backdrop.value = interpolate(scale, [0.4, 1], [0.25, 1], "clamp");
    },
    onFinalize: () => {
      "worklet";
      if (!isPinching.value) return;

      isPinching.value = false;

      const index = activeIndex.value;
      const zoom = zooms[index];
      const scale = zoom.scale.value;

      if (pinchStart.value.scale <= 1.01 && scale < CLOSING_SCALE) {
        scheduleOnRN(onClose);
        return;
      }

      const nextScale = clamp(scale, 1, MAX_SCALE);
      const ratio = nextScale / scale;

      settle(
        index,
        nextScale,
        focal.value.x - (focal.value.x - zoom.x.value) * ratio,
        focal.value.y - (focal.value.y - zoom.y.value) * ratio,
      );
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    maxDelay: 250,
    maxDistance: 20,
    onActivate: (event) => {
      "worklet";
      if (!isReady.value) return;

      const index = activeIndex.value;

      if (zooms[index].scale.value > 1.05) {
        settle(index, 1, 0, 0);
        return;
      }

      settle(
        index,
        DOUBLE_TAP_SCALE,
        (event.x - screen.width / 2) * (1 - DOUBLE_TAP_SCALE),
        (event.y - screen.height / 2) * (1 - DOUBLE_TAP_SCALE),
      );
    },
  });

  const singleTap = useTapGesture({
    maxDuration: 250,
    maxDistance: 10,
    onActivate: () => {
      "worklet";
      if (isReady.value) scheduleOnRN(onTap);
    },
  });

  const taps = useExclusiveGestures(doubleTap, singleTap);

  return {
    gesture: useSimultaneousGestures(pan, pinch, taps),
    goToPage,
  };
};
