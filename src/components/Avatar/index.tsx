import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

import useProfile from "../../hooks/useProfile";
import { colors } from "../../theme";
import { getInitials } from "../../utils/text";

interface AvatarProps {
  onPress?: () => void;
  size?: "small" | "medium" | "large";
  mode?: "default" | "picker";
  imageBase64?: string;
  /** Shows a gear on the edge, for an avatar that opens the settings. */
  hasSettingsBadge?: boolean;
}

const Avatar: React.FC<AvatarProps> = (props) => {
  const {
    onPress,
    size = "small",
    mode = "default",
    imageBase64,
    hasSettingsBadge = false,
  } = props;

  const profile = useProfile();

  const width = size === "small" ? 60 : size === "medium" ? 100 : 120;
  const avatar =
    imageBase64 ||
    (profile.profilePicture
      ? `data:image/jpeg;base64,${profile.profilePicture}`
      : undefined);

  const initials = getInitials(profile.firstName, profile.lastName);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={hasSettingsBadge ? "Ayarlar" : undefined}
    >
      <View
        style={[
          styles.circle,
          { borderRadius: width / 2, width, height: width },
        ]}
      >
        {avatar ? (
          <Image
            source={{ uri: avatar }}
            contentFit="cover"
            style={{ width, height: width }}
          />
        ) : (
          <LinearGradient
            colors={["#aa80ff", "#7733ff"]}
            start={{ x: 0.3, y: 0.3 }}
            end={{ x: 1, y: 1 }}
            style={[styles.fallback, { width, height: width }]}
          >
            {initials ? (
              <Text
                allowFontScaling={false}
                style={[styles.initials, { fontSize: width * 0.36 }]}
              >
                {initials}
              </Text>
            ) : (
              <Ionicons
                name="person-outline"
                size={width * 0.45}
                color="#fff"
              />
            )}
          </LinearGradient>
        )}
        {mode === "picker" && (
          <View style={styles.pickerContainer}>
            <Text style={styles.pickerText}>Değiştir</Text>
          </View>
        )}
      </View>

      {hasSettingsBadge && (
        <View style={styles.badge}>
          <Ionicons name="settings-outline" size={13} color="#fff" />
        </View>
      )}
    </Pressable>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  circle: {
    overflow: "hidden",
  },
  fallback: {
    justifyContent: "center",
    alignItems: "center",
  },
  initials: {
    color: "#fff",
    fontWeight: "bold",
  },
  badge: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#fff",
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  pickerContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    height: "25%",
    justifyContent: "center",
    alignItems: "center",
  },
  pickerText: {
    textAlign: "center",
    color: "#fff",
  },
});
