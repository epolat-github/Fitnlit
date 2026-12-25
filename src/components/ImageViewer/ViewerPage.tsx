import { Image } from "expo-image";
import { memo } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { Rect, Size, ViewerImage, Zoom } from "./types";
import { mix } from "./utils";

interface ViewerPageProps {
  image: ViewerImage;
  index: number;
  left: number;
  screen: Size;
  /** The size of the image when it is not zoomed. */
  fittedSize: Size;
  zoom: Zoom;
  activeIndex: SharedValue<number>;
  /** 0 is the image at the place of its thumbnail, 1 the open one. */
  progress: SharedValue<number>;
  backdrop: SharedValue<number>;
  opacity: SharedValue<number>;
  thumbnail: SharedValue<Rect>;
  thumbnailRadius: number;
  /** Draws the image with all its pixels, which takes a moment. */
  isSharp: boolean;
  onLoad: (index: number, size: Size) => void;
  onDisplay: (index: number) => void;
}

const ViewerPage: React.FC<ViewerPageProps> = ({
  image,
  index,
  left,
  screen,
  fittedSize,
  zoom,
  activeIndex,
  progress,
  backdrop,
  opacity,
  thumbnail,
  thumbnailRadius,
  isSharp,
  onLoad,
  onDisplay,
}) => {
  // only cuts the image like its thumbnail does, the image itself is drawn once
  const frameStyle = useAnimatedStyle(() => {
    const amount = index === activeIndex.value ? progress.value : 1;
    const { x, y, width, height } = thumbnail.value;

    return {
      width: mix(width, fittedSize.width, amount),
      height: mix(height, fittedSize.height, amount),
      borderRadius: mix(
        thumbnailRadius,
        thumbnailRadius * (1 - backdrop.value),
        amount,
      ),
      opacity: index === activeIndex.value ? opacity.value : 1,
      transform: [
        {
          translateX:
            mix(x + width / 2 - screen.width / 2, 0, amount) + zoom.x.value,
        },
        {
          translateY:
            mix(y + height / 2 - screen.height / 2, 0, amount) + zoom.y.value,
        },
        { scale: zoom.scale.value },
      ],
    };
  });

  const imageStyle = useAnimatedStyle(() => {
    const amount = index === activeIndex.value ? progress.value : 1;
    const { width, height } = thumbnail.value;

    return {
      transform: [
        {
          scale: Math.max(
            mix(width, fittedSize.width, amount) / fittedSize.width,
            mix(height, fittedSize.height, amount) / fittedSize.height,
          ),
        },
      ],
    };
  });

  return (
    <Animated.View style={[styles.page, screen, { left }]}>
      <Animated.View style={[styles.frame, frameStyle]}>
        <Animated.View style={[styles.image, fittedSize, imageStyle]}>
          <Image
            source={{ uri: image.uri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            onLoad={({ source }) =>
              onLoad(index, { width: source.width, height: source.height })
            }
            onDisplay={() => onDisplay(index)}
          />
          {isSharp && (
            <Image
              source={{ uri: image.uri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              allowDownscaling={false}
            />
          )}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  page: {
    position: "absolute",
    top: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  frame: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    flexShrink: 0,
  },
});

export default memo(ViewerPage);
