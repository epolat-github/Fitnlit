import { Image } from "expo-image";
import { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useImageViewerContext } from "./ImageViewerContext";
import ScalePressable from "../ScalePressable";

interface ImageViewerThumbnailProps {
  /** Which of the images of the ImageViewer around it. */
  index: number;
  /** Needs a size, the image fills it. */
  style?: StyleProp<ViewStyle>;
  radius?: number;
  /** Lies on the image, for example a label. */
  children?: ReactNode;
}

/** An image that grows into the viewer when it is pressed. */
const ImageViewerThumbnail: React.FC<ImageViewerThumbnailProps> = ({
  index,
  style,
  radius = 0,
  children,
}) => {
  const { images, hiddenIndex, thumbnails, setSize, open } =
    useImageViewerContext();
  const { uri, label } = images[index];

  const opacity = useSharedValue(1);

  // The viewer has the image while it is open, there are not two of it. They
  // change places unseen, only a swipe in the viewer fades one for the other.
  useAnimatedReaction(
    () => hiddenIndex.value,
    (current, previous) => {
      const nextOpacity = current === index ? 0 : 1;
      const isSwipe = current >= 0 && previous !== null && previous >= 0;

      opacity.value = isSwipe
        ? withTiming(nextOpacity, { duration: 250 })
        : nextOpacity;
    },
  );

  const imageStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const childrenStyle = useAnimatedStyle(() => ({
    opacity: withTiming(hiddenIndex.value === index ? 0 : 1, { duration: 180 }),
  }));

  return (
    <ScalePressable
      onPress={() => open(index, radius)}
      accessibilityRole="imagebutton"
      accessibilityLabel={label}
      accessibilityHint="Tam ekran açar"
      style={[style, styles.container, { borderRadius: radius }]}
    >
      <View
        ref={(view) => {
          if (view) thumbnails.current.set(index, view);
          else thumbnails.current.delete(index);
        }}
        collapsable={false}
        style={StyleSheet.absoluteFill}
      >
        <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
          <Image
            source={{ uri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={180}
            onLoad={({ source }) =>
              setSize(index, { width: source.width, height: source.height })
            }
          />
        </Animated.View>
      </View>

      <Animated.View
        style={[StyleSheet.absoluteFill, childrenStyle]}
        pointerEvents="none"
      >
        {children}
      </Animated.View>
    </ScalePressable>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
});

export default ImageViewerThumbnail;
