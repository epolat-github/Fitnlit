import { Image } from "expo-image";
import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { spacing } from "../../../theme";
import ScalePressable from "../../ScalePressable";

interface PhotoCardProps {
  title: string;
  image: string;
  height: number;
  isSmall?: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
  /** Shown below the title. */
  children?: ReactNode;
}

/** A card with text over its photo, shaded like the goal cards. */
const PhotoCard: React.FC<PhotoCardProps> = ({
  title,
  image,
  height,
  isSmall,
  accessibilityLabel = title,
  onPress,
  children,
}) => (
  <ScalePressable
    onPress={onPress}
    accessibilityLabel={accessibilityLabel}
    // grows with large system fonts
    style={[styles.card, { minHeight: height }]}
  >
    <Image
      source={image}
      contentFit="cover"
      // the head of a person is near the top
      contentPosition={{ top: "15%", left: "50%" }}
      transition={200}
      style={StyleSheet.absoluteFill}
    />
    <View
      style={[styles.shade, !!children && styles.strongShade]}
      pointerEvents="none"
    />

    <View style={styles.texts}>
      <Text
        style={[styles.title, isSmall && styles.smallTitle]}
        numberOfLines={2}
      >
        {title}
      </Text>
      {children}
    </View>
  </ScalePressable>
);

export default PhotoCard;

// Darker on the left, where the text is.
const SIDE_SHADE =
  "linear-gradient(to right, rgba(20, 14, 50, 0.85), rgba(20, 14, 50, 0.15))";
// The texts below the title reach the bright side of the photo.
const BOTTOM_SHADE =
  "linear-gradient(to bottom, rgba(20, 14, 50, 0) 20%, rgba(20, 14, 50, 0.75))";

const styles = StyleSheet.create({
  card: {
    justifyContent: "flex-end",
    padding: 16,
    borderRadius: 16,
    overflow: "hidden",
    // until the photo is there
    backgroundColor: "#3A3458",
  },
  // Not the expo-linear-gradient package: it draws on the CPU, again each time the screen
  // comes or goes, and a list of cards held up every transition.
  shade: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: SIDE_SHADE,
  },
  strongShade: {
    experimental_backgroundImage: `${BOTTOM_SHADE}, ${SIDE_SHADE}`,
  },
  texts: {
    gap: spacing.small,
  },
  title: {
    maxWidth: "75%",
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  smallTitle: {
    maxWidth: "100%",
    fontSize: 17,
  },
});
