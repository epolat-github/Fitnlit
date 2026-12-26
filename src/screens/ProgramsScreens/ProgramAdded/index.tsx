import {
  StackActions,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Image } from "expo-image";
import { useEffect } from "react";
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import Button from "../../../components/Button";
import SuccessBurst from "../../../components/SuccessBurst";
import { useHaptics } from "../../../hooks/useHaptics";
import {
  ProgramsStackNavigationRouteProp,
  ProgramsStackNavigationType,
} from "../../../navigation/ProgramsStackNavigator";
import { useProgramDetails } from "../../../queries/programs";
import { colors, spacing } from "../../../theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const PHOTO_SIZE = 124;
const BADGE_SIZE = 44;
const CHECK = "M12 22.5L19 29.5L32 16";
const CHECK_LENGTH = 30;

/** Congratulates after a program was bought, over its details. */
const ProgramAdded = () => {
  const navigation =
    useNavigation<ProgramsStackNavigationType<"ProgramAdded">>();
  const {
    params: { programId, categoryId, isFirst },
  } = useRoute<ProgramsStackNavigationRouteProp<"ProgramAdded">>();
  const { bottom } = useSafeAreaInsets();
  const { runSuccessHaptic } = useHaptics();

  const { data: program } = useProgramDetails(programId, categoryId);
  const name = program?.name ?? "Yeni program";

  const title = isFirst ? "Tebrikler, aramıza hoş geldiniz!" : "Tebrikler!";
  const description = isFirst
    ? `${name} hazır.\nBugünden başlayabilirsiniz.`
    : `${name}\nprogramlarınıza eklendi.`;

  const photo = useSharedValue(0);
  const badge = useSharedValue(0);
  const check = useSharedValue(0);
  const burst = useSharedValue(0);
  const text = useSharedValue(0);

  useEffect(() => {
    // once the sheet has come up
    photo.value = withDelay(180, withTiming(1, POP));
    badge.value = withDelay(480, withTiming(1, POP));
    check.value = withDelay(640, withTiming(1, CHECK_DRAWING));
    burst.value = withDelay(460, withTiming(1, BURST));
    text.value = withDelay(340, withTiming(1, TEXT));

    const haptic = setTimeout(runSuccessHaptic, 600);

    return () => clearTimeout(haptic);
  }, [badge, burst, check, photo, runSuccessHaptic, text]);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`${title} ${description}`);
  }, [description, title]);

  const photoStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, photo.value * 2),
    transform: [{ scale: 0.6 + 0.4 * photo.value }],
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badge.value }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    opacity: text.value,
    transform: [{ translateY: 14 * (1 - text.value) }],
  }));
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - check.value),
    // a round cap is a dot even when nothing is drawn
    opacity: check.value > 0 ? 1 : 0,
  }));

  const leaveCatalog = () => {
    const home = navigation.getParent();

    // The first program is already selected. Otherwise the list of the
    // programs is right below the catalog.
    if (isFirst) home?.dispatch(StackActions.popToTop());
    else home?.goBack();
  };

  return (
    <View
      style={[
        styles.container,
        // iOS keeps the sheet above the edge of the screen itself
        { paddingBottom: Platform.OS === "ios" ? 0 : bottom + spacing.small },
      ]}
    >
      <View style={styles.photoArea}>
        <SuccessBurst progress={burst} radius={PHOTO_SIZE / 2} />
        <Animated.View style={photoStyle}>
          <Image
            source={program?.image}
            contentFit="cover"
            style={styles.photo}
          />
        </Animated.View>
        <Animated.View style={[styles.badge, badgeStyle]}>
          <View style={styles.badgeFill}>
            <Svg width={BADGE_SIZE} height={BADGE_SIZE} viewBox="0 0 44 44">
              <AnimatedPath
                d={CHECK}
                fill="none"
                stroke="#fff"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={CHECK_LENGTH}
                animatedProps={checkProps}
              />
            </Svg>
          </View>
        </Animated.View>
      </View>

      <Animated.View style={[styles.texts, textStyle]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </Animated.View>

      <View style={styles.buttons}>
        <Button
          text={isFirst ? "Hadi Başlayalım" : "Programlarımı Gör"}
          textStyle={styles.buttonText}
          onPress={leaveCatalog}
        />
        <Button
          text="Keşfetmeye Devam Et"
          containerStyle={styles.quietButton}
          textStyle={styles.quietButtonText}
          onPress={navigation.goBack}
        />
      </View>
    </View>
  );
};

export default ProgramAdded;

// goes a little too far and settles
const POP = { duration: 520, easing: Easing.bezier(0.34, 1.5, 0.64, 1) };
const CHECK_DRAWING = { duration: 320, easing: Easing.out(Easing.cubic) };
const BURST = { duration: 1100, easing: Easing.out(Easing.cubic) };
const TEXT = { duration: 380, easing: Easing.out(Easing.cubic) };

const styles = StyleSheet.create({
  container: {
    gap: spacing.large,
    paddingTop: 48,
    paddingHorizontal: spacing.large,
    backgroundColor: "#fff",
  },
  photoArea: {
    alignSelf: "center",
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
  },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: PHOTO_SIZE / 2,
    backgroundColor: colors.tint,
  },
  badge: {
    position: "absolute",
    right: -6,
    bottom: -4,
    // the white ring separates it from the photo
    padding: 4,
    borderRadius: BADGE_SIZE / 2 + 4,
    backgroundColor: "#fff",
  },
  badgeFill: {
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: colors.primary,
  },
  texts: {
    gap: spacing.small,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    textAlign: "center",
    color: colors.primary,
  },
  description: {
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center",
    color: colors.textMuted,
  },
  buttons: {
    gap: spacing.small,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  quietButton: {
    backgroundColor: "#fff",
  },
  quietButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
});
