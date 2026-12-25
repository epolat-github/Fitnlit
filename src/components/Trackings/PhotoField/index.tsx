import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "../../../theme";
import ScalePressable from "../../ScalePressable";

interface PhotoFieldProps {
  label: string;
  uri?: string;
  onPick: () => void;
  onRemove: () => void;
}

const PhotoField: React.FC<PhotoFieldProps> = ({
  label,
  uri,
  onPick,
  onRemove,
}) => (
  <View style={styles.container}>
    <ScalePressable
      onPress={onPick}
      accessibilityLabel={
        uri ? `${label} fotoğrafını değiştir` : `${label} fotoğraf ekle`
      }
      style={styles.box}
    >
      {uri ? (
        <>
          <Image
            source={{ uri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={180}
          />
          <View style={styles.tag}>
            <Text style={styles.tagText}>{label}</Text>
          </View>
        </>
      ) : (
        <>
          <Feather name="plus" size={24} color={colors.primary} />
          <Text style={styles.label}>{label}</Text>
        </>
      )}
    </ScalePressable>

    {uri && (
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`${label} fotoğrafını kaldır`}
        style={styles.remove}
      >
        <View style={styles.removeIcon}>
          <Feather name="x" size={16} color="#fff" />
        </View>
      </Pressable>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  box: {
    height: 132,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#F5F3FC",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
  tag: {
    position: "absolute",
    left: 8,
    bottom: 8,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "#16151D",
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  remove: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  removeIcon: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#16151D",
  },
});

export default PhotoField;
