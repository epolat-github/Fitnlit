import { useMemo } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";

import { spacing } from "../../../theme";
import ImageViewer, {
  ImageViewerThumbnail,
  useThumbnailScroll,
} from "../../ImageViewer";

/** Shows the edge of the next photo when there is more than one. */
const WIDTH_OF_MANY = 0.68;

interface EntryPhotosProps {
  photos: { label: string; base64: string }[];
}

const PhotoRow: React.FC<EntryPhotosProps> = ({ photos }) => {
  const { width: windowWidth } = useWindowDimensions();
  const width =
    photos.length === 1
      ? windowWidth - spacing.medium * 2
      : Math.round(windowWidth * WIDTH_OF_MANY);
  const stride = width + spacing.medium;

  // the last one stops at the end of the row
  const offsets = useMemo(() => {
    const lastOffset = Math.max(
      photos.length * stride + spacing.medium - windowWidth,
      0,
    );

    return photos.map((_, index) => Math.min(index * stride, lastOffset));
  }, [photos, stride, windowWidth]);
  const { scrollRef, position } = useThumbnailScroll(offsets);

  const images = useMemo(
    () =>
      photos.map(({ label, base64 }) => ({
        uri: `data:image/jpeg;base64,${base64}`,
        label,
      })),
    [photos],
  );

  return (
    <ImageViewer images={images} position={position}>
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        scrollEnabled={photos.length > 1}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={stride}
        contentContainerStyle={styles.content}
      >
        {images.map(({ label }, index) => (
          <ImageViewerThumbnail
            key={label}
            index={index}
            radius={16}
            style={[styles.photo, { width, height: (width * 4) / 3 }]}
          >
            <View style={styles.tag}>
              <Text style={styles.tagText}>{label}</Text>
            </View>
          </ImageViewerThumbnail>
        ))}
      </Animated.ScrollView>
    </ImageViewer>
  );
};

/** The progress photos of one day, from edge to edge of the screen. */
const EntryPhotos: React.FC<EntryPhotosProps> = ({ photos }) =>
  photos.length === 0 ? (
    <Text style={styles.empty}>O gün fotoğraf eklenmemiş.</Text>
  ) : (
    <PhotoRow photos={photos} />
  );

const styles = StyleSheet.create({
  content: {
    gap: spacing.medium,
    paddingHorizontal: spacing.medium,
  },
  photo: {
    backgroundColor: "#F5F3FC",
  },
  tag: {
    position: "absolute",
    left: spacing.medium,
    bottom: spacing.medium,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#16151D",
  },
  tagText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  empty: {
    paddingHorizontal: spacing.medium,
    fontSize: 14,
    color: "#62606E",
  },
});

export default EntryPhotos;
