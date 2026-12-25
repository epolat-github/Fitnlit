import Feather from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import { useEvent } from "expo";
import { VideoView } from "expo-video";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import useExercisePlayer from "../../../hooks/useExercisePlayer";
import { WorkoutsStackNavigationType } from "../../../navigation/WorkoutsStackNavigator";
import { colors, spacing } from "../../../theme";
import { WorkoutExercise } from "../../../types/workouts.type";
import QueryFallback from "../../QueryFallback";
import SkeletonLoader from "../../SkeletonLoader";

const ASPECT_RATIO = 3 / 2;
/** The round top of the content lies on the video, this gives half of it back. */
const COVERED_HEIGHT = 12;

/** The video of an exercise from edge to edge, under the status bar. */
const ExerciseHero: React.FC<{ exercise: WorkoutExercise }> = ({
  exercise,
}) => {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const height = width / ASPECT_RATIO + COVERED_HEIGHT;

  const navigation =
    useNavigation<WorkoutsStackNavigationType<"ExerciseDetails">>();
  const view = useRef<VideoView>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { video, player } = useExercisePlayer(exercise);
  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });
  const { videoTrack } = useEvent(player, "videoTrackChange", {
    videoTrack: player.videoTrack,
  });

  const hasVideo = !!exercise.fileName && !!video.data;

  // in the header: it lies over the video and takes the touches there
  useEffect(() => {
    const open = () => view.current?.enterFullscreen();

    navigation.setOptions({
      // the system button on iOS, its icon stays visible on any video
      unstable_headerRightItems: () =>
        hasVideo
          ? [
              {
                type: "button",
                label: "Tam ekran",
                icon: {
                  type: "sfSymbol",
                  name: "arrow.up.left.and.arrow.down.right",
                },
                onPress: open,
              },
            ]
          : [],
      // Android
      headerRight: hasVideo
        ? () => (
            <Pressable
              onPress={open}
              hitSlop={spacing.small}
              accessibilityRole="button"
              accessibilityLabel="Tam ekran"
            >
              <Feather name="maximize" size={22} color="#fff" />
            </Pressable>
          )
        : undefined,
    });
  }, [hasVideo, navigation]);

  // a wide video only loses its edges, an upright one would lose the movement
  const isUpright =
    !!videoTrack && videoTrack.size.height > videoTrack.size.width;

  const toggle = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  };

  const renderVideo = () => {
    if (!exercise.fileName) {
      return <Text style={styles.empty}>Bu egzersizin videosu yok</Text>;
    }

    if (!video.data) {
      return (
        <View style={[styles.fallback, !!video.error && styles.error]}>
          <QueryFallback
            error={video.error}
            onRetry={video.refetch}
            loader={<SkeletonLoader style={{ height }} />}
          />
        </View>
      );
    }

    return (
      <>
        <VideoView
          ref={view}
          style={[StyleSheet.absoluteFill, isUpright && styles.upright]}
          contentFit={isUpright ? "contain" : "cover"}
          player={player}
          // the way out of the full screen is one of them
          nativeControls={isFullscreen}
          onFullscreenEnter={() => setIsFullscreen(true)}
          onFullscreenExit={() => setIsFullscreen(false)}
          fullscreenOptions={{ enable: true }}
        />
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Videoyu duraklat" : "Videoyu oynat"}
          style={styles.toggle}
        >
          {!isPlaying && (
            <Animated.View
              entering={FadeIn.duration(150)}
              exiting={FadeOut.duration(150)}
              style={styles.play}
            >
              <Feather name="play" size={26} color="#fff" style={styles.icon} />
            </Animated.View>
          )}
        </Pressable>
      </>
    );
  };

  return (
    <View style={[styles.hero, { paddingTop: top }]}>
      <View style={[styles.video, { height }]}>{renderVideo()}</View>
    </View>
  );
};

export default ExerciseHero;

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.text,
  },
  video: {
    justifyContent: "center",
    overflow: "hidden",
  },
  // all of it is shown, nothing of it may be covered
  upright: {
    bottom: 2 * COVERED_HEIGHT,
  },
  empty: {
    textAlign: "center",
    color: "#fff",
  },
  fallback: {
    flex: 1,
    justifyContent: "center",
  },
  // its texts are dark
  error: {
    backgroundColor: colors.background,
  },
  toggle: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  play: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(28, 27, 34, 0.6)",
  },
  // the triangle looks off center without it
  icon: {
    marginLeft: 3,
  },
});
