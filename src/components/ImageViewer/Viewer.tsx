import Feather from "@expo/vector-icons/Feather";
import { BlurView } from "expo-blur";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  makeMutable,
  SharedValue,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import ViewerPage from "./ViewerPage";
import { Rect, Size, ViewerImage, Zoom } from "./types";
import { useViewerGestures } from "./useViewerGestures";
import { clamp, getFittedSize } from "./utils";

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

const PAGE_GAP = 20;
const BLUR = 70;
/** Android has no blur here, a darker background stands in for it. */
const DIM = Platform.OS === "ios" ? 0.45 : 0.92;

const OPENING = { duration: 400, easing: Easing.bezier(0.32, 0.2, 0.1, 1) };
const CLOSING = { duration: 320, easing: Easing.bezier(0.3, 0.4, 0.15, 1) };
/** Opens anyway when the image is not on the screen by then. */
const MAX_WAIT = 300;

interface ViewerProps {
  images: ViewerImage[];
  initialIndex: number;
  initialRect: Rect;
  thumbnailRadius: number;
  sizes: Record<number, Size>;
  hiddenIndex: SharedValue<number>;
  onSizeChange: (index: number, size: Size) => void;
  position?: SharedValue<number>;
  /** Nothing when the thumbnail is not on the screen. */
  measureThumbnail: (index: number) => Promise<Rect | undefined>;
  onClosed: () => void;
}

const Viewer: React.FC<ViewerProps> = ({
  images,
  initialIndex,
  initialRect,
  thumbnailRadius,
  sizes,
  hiddenIndex,
  onSizeChange,
  position,
  measureThumbnail,
  onClosed,
}) => {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const screen = { width, height };
  const pageStride = width + PAGE_GAP;

  const [index, setIndex] = useState(initialIndex);
  // the image with all its pixels, only while nothing moves
  const [sharpIndex, setSharpIndex] = useState<number>();
  const [isLeaving, setIsLeaving] = useState(false);
  const [areControlsShown, setAreControlsShown] = useState(true);
  const [zooms] = useState<Zoom[]>(() =>
    images.map(() => ({
      scale: makeMutable(1),
      x: makeMutable(0),
      y: makeMutable(0),
    })),
  );
  const hasStarted = useRef(false);
  const isClosing = useRef(false);
  const isMounted = useRef(true);

  const progress = useSharedValue(0);
  const backdrop = useSharedValue(1);
  const opacity = useSharedValue(1);
  const isReady = useSharedValue(false);
  const thumbnail = useSharedValue(initialRect);
  const activeIndex = useSharedValue(initialIndex);
  const pagesX = useSharedValue(-initialIndex * pageStride);

  // the thumbnail is a good guess until the image has told its own size
  const fittedSizes = images.map((_, imageIndex) =>
    getFittedSize(sizes[imageIndex] ?? initialRect, screen),
  );

  const start = () => {
    if (hasStarted.current) return;

    hasStarted.current = true;
    hiddenIndex.value = initialIndex;
    progress.value = withTiming(1, OPENING, () => {
      isReady.value = true;
      scheduleOnRN(setSharpIndex, initialIndex);
    });
  };

  useEffect(() => {
    const timeout = setTimeout(start, MAX_WAIT);

    isMounted.current = true;

    return () => {
      isMounted.current = false;
      clearTimeout(timeout);
    };
    // only once, when it is opened
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useAnimatedReaction(
    () => pagesX.value,
    (current) => {
      if (position) {
        position.value = clamp(-current / pageStride, 0, images.length - 1);
      }
    },
  );

  // the page can still be scrolling to it when the viewer is closed
  const followThumbnail = () => {
    const update = async () => {
      const rect = await measureThumbnail(index);

      if (!isMounted.current) return;
      if (rect) thumbnail.value = rect;
      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  };

  const close = async () => {
    if (isClosing.current) return;

    isClosing.current = true;
    setIsLeaving(true);
    isReady.value = false;

    const rect = await measureThumbnail(index);
    const zoom = zooms[index];
    const finish = () => {
      "worklet";
      // the thumbnail is there again before the viewer goes away
      hiddenIndex.value = -1;
      if (position) position.value = -1;
      scheduleOnRN(onClosed);
    };

    pagesX.value = withTiming(-index * pageStride, CLOSING);

    if (!rect) {
      backdrop.value = withTiming(0, CLOSING);
      zoom.y.value = withTiming(zoom.y.value + height * 0.15, CLOSING);
      opacity.value = withTiming(0, CLOSING, finish);
      return;
    }

    thumbnail.value = rect;
    followThumbnail();
    zoom.scale.value = withTiming(1, CLOSING);
    zoom.x.value = withTiming(0, CLOSING);
    zoom.y.value = withTiming(0, CLOSING);
    progress.value = withTiming(0, CLOSING, finish);
  };

  const { gesture, goToPage } = useViewerGestures({
    screen,
    pageStride,
    fittedSizes,
    zooms,
    activeIndex,
    pagesX,
    backdrop,
    isReady,
    onIndexChange: (nextIndex) => {
      hiddenIndex.value = nextIndex;
      setIndex(nextIndex);
    },
    onSettle: setSharpIndex,
    onTap: () => setAreControlsShown((prev) => !prev),
    onClose: close,
  });

  const blurProps = useAnimatedProps(() => ({
    intensity: BLUR * progress.value * backdrop.value,
  }));
  const dimStyle = useAnimatedStyle(() => ({
    opacity: DIM * progress.value * backdrop.value,
  }));
  const pagesStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pagesX.value }],
  }));
  const shownStyle = useAnimatedStyle(() => ({
    opacity: withTiming(areControlsShown ? 1 : 0, { duration: 180 }),
  }));
  // leave as soon as the image is pulled away
  const controlsStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(progress.value, [0.6, 1], [0, 1], "clamp") *
      interpolate(backdrop.value, [0.85, 1], [0, 1], "clamp"),
  }));

  const { label } = images[index];

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={close}
    >
      {/* the page gets its own one back while it comes into view */}
      {!isLeaving && <StatusBar style="light" animated />}

      <GestureHandlerRootView
        style={styles.container}
        accessibilityViewIsModal
        onAccessibilityEscape={close}
      >
        <AnimatedBlurView
          style={StyleSheet.absoluteFill}
          tint="dark"
          animatedProps={blurProps}
        />
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.dim, dimStyle]}
        />

        <GestureDetector gesture={gesture}>
          <View
            style={styles.container}
            accessible
            accessibilityRole={images.length > 1 ? "adjustable" : "image"}
            accessibilityLabel={label}
            accessibilityValue={
              images.length > 1
                ? { text: `${index + 1} / ${images.length}` }
                : undefined
            }
            accessibilityActions={[
              { name: "increment" },
              { name: "decrement" },
            ]}
            onAccessibilityAction={({ nativeEvent }) => {
              const nextIndex =
                index + (nativeEvent.actionName === "increment" ? 1 : -1);

              if (images[nextIndex]) goToPage(nextIndex, 0);
            }}
          >
            <Animated.View style={[styles.container, pagesStyle]}>
              {images.map((image, imageIndex) =>
                // the ones next to it are ready before they are pulled in, but
                // do not hold up the opening
                Math.abs(imageIndex - index) >
                (sharpIndex === undefined ? 0 : 1) ? null : (
                  <ViewerPage
                    key={imageIndex}
                    image={image}
                    index={imageIndex}
                    left={imageIndex * pageStride}
                    screen={screen}
                    fittedSize={fittedSizes[imageIndex]}
                    zoom={zooms[imageIndex]}
                    activeIndex={activeIndex}
                    progress={progress}
                    backdrop={backdrop}
                    opacity={opacity}
                    thumbnail={thumbnail}
                    thumbnailRadius={thumbnailRadius}
                    isSharp={imageIndex === sharpIndex}
                    onLoad={onSizeChange}
                    onDisplay={(displayedIndex) => {
                      if (displayedIndex === initialIndex) start();
                    }}
                  />
                ),
              )}
            </Animated.View>
          </View>
        </GestureDetector>

        <Animated.View
          style={[StyleSheet.absoluteFill, controlsStyle]}
          pointerEvents="box-none"
        >
          <Animated.View
            style={[StyleSheet.absoluteFill, shownStyle]}
            pointerEvents={areControlsShown ? "box-none" : "none"}
          >
            <View
              style={[styles.header, { top: top + 4 }]}
              pointerEvents="box-none"
            >
              {images.length > 1 && (
                <Text style={styles.count}>
                  {index + 1} / {images.length}
                </Text>
              )}
              <Pressable
                onPress={close}
                accessibilityRole="button"
                accessibilityLabel="Kapat"
                hitSlop={8}
                style={styles.close}
              >
                <Feather name="x" size={22} color="#fff" />
              </Pressable>
            </View>

            {label && (
              <View
                style={[styles.footer, { bottom: Math.max(bottom, 16) + 12 }]}
                pointerEvents="none"
              >
                <Text style={styles.label}>{label}</Text>
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dim: {
    backgroundColor: "#000",
  },
  header: {
    position: "absolute",
    left: 16,
    right: 16,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  // readable on a bright image too
  count: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "rgba(22, 21, 29, 0.6)",
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  close: {
    position: "absolute",
    right: 0,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "rgba(22, 21, 29, 0.6)",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  label: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 18,
    overflow: "hidden",
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    backgroundColor: "rgba(22, 21, 29, 0.6)",
  },
});

export default Viewer;
