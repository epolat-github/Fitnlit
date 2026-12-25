import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useEventListener } from "expo";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "../../../components/Button";
import ScalePressable from "../../../components/ScalePressable";
import SwapText from "../../../components/SwapText";
import ExerciseVideo, {
  VIDEO_HEIGHT,
} from "../../../components/Workouts/ExerciseVideo";
import PlayPauseIcon from "../../../components/Workouts/PlayPauseIcon";
import RestTimer, { Rest } from "../../../components/Workouts/RestTimer";
import WorkoutProgress from "../../../components/Workouts/WorkoutProgress";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import useContentSlide from "../../../hooks/useContentSlide";
import useExercisePlayer from "../../../hooks/useExercisePlayer";
import useFinishWorkout from "../../../hooks/useFinishWorkout";
import useRestSound from "../../../hooks/useRestSound";
import {
  WorkoutsStackNavigationRouteProp,
  WorkoutsStackNavigationType,
} from "../../../navigation/WorkoutsStackNavigator";
import { useHome } from "../../../queries/home";
import {
  useCompleteWorkout,
  useExerciseVideo,
  useWorkoutDay,
} from "../../../queries/workoutPlan";
import { colors, spacing } from "../../../theme";
import { formatRest, getDoneCount, getWorkText } from "../../../utils/workouts";

const WorkoutHelper = () => {
  const navigation =
    useNavigation<WorkoutsStackNavigationType<"WorkoutHelper">>();

  const {
    params: { date },
  } = useRoute<WorkoutsStackNavigationRouteProp<"WorkoutHelper">>();

  const { showSnackbar } = useSnackbarContext();
  const { data: home } = useHome();
  const day = useWorkoutDay(date);
  const { mutate: saveProgress } = useCompleteWorkout();
  const { confirmFinish, isPending } = useFinishWorkout();

  const moves = day?.boughtProgramDetailDTOs ?? [];
  const isInProgress = !!day?.isToday && !day.isCompleted;

  // continues with the first exercise that is not done
  const [currentMoveIndex, setCurrentMoveIndex] = useState(() =>
    isInProgress ? Math.min(day.successExersiceIndex, moves.length - 1) : 0,
  );
  // The rest before the exercise that comes next, null while exercising.
  const [rest, setRest] = useState<Rest | null>(null);
  const isResting = rest !== null;
  const restSound = useRestSound();

  const { slide, contentStyle } = useContentSlide();
  // the same way for the texts, they move up or down
  const textDirection = useSharedValue<1 | -1>(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentMove = moves[currentMoveIndex];
  const nextMove = moves[currentMoveIndex + 1];

  const isPreviousMoveAvailable = currentMoveIndex > 0;
  const isNextMoveAvailable = !!nextMove;

  const { video, player } = useExercisePlayer(
    isResting ? undefined : currentMove,
  );
  // loaded early, so that the next exercise starts without waiting
  const upcomingMove = video.data ? nextMove : undefined;
  useExerciseVideo(isResting ? currentMove : upcomingMove);

  useEventListener(player, "playingChange", ({ isPlaying }) => {
    setIsPlaying(isPlaying);
  });

  const toggleVideo = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  };

  const doneCount = day ? getDoneCount(day) : 0;
  const isCurrentDone = currentMoveIndex < doneCount;

  const move = (direction: 1 | -1, replace: () => void) => {
    textDirection.value = direction;
    slide(direction, replace);
  };

  const goToMove = (index: number) => {
    move(index > currentMoveIndex ? 1 : -1, () => setCurrentMoveIndex(index));
  };

  const completeMove = () => {
    const nextIndex = currentMoveIndex + 1;

    move(1, () => {
      setCurrentMoveIndex(nextIndex);

      if (currentMove.rest > 0) {
        setRest({
          endsAt: Date.now() + currentMove.rest * 1000,
          total: currentMove.rest,
        });
      }

      // not before: the button would change while the exercise is leaving
      saveProgress(
        {
          boughtProgramId: home?.selectedBoughtProgramId ?? undefined,
          date,
          index: nextIndex,
        },
        {
          onError: (err) => showSnackbar(err.message, { variant: "error" }),
        },
      );
    });
  };

  const endRest = () => move(1, () => setRest(null));

  const extendRest = () => {
    setRest(
      (prev) =>
        prev && {
          endsAt: prev.endsAt + EXTRA_REST_SECONDS * 1000,
          total: prev.total + EXTRA_REST_SECONDS,
        },
    );
  };

  const getMainAction = () => {
    if (isResting) return { text: "Dinlenmeyi Atla", onPress: endRest };

    if (isNextMoveAvailable) {
      return isInProgress && !isCurrentDone
        ? { text: "Egzersizi Tamamla", onPress: completeMove }
        : {
            text: "Sonraki Egzersiz",
            onPress: () => goToMove(currentMoveIndex + 1),
          };
    }

    return isInProgress
      ? {
          text: "Antrenmanı Tamamla",
          onPress: () => confirmFinish(date, navigation.goBack),
        }
      : { text: "Kapat", onPress: navigation.goBack };
  };

  // while resting, the exercise that comes next is already the current one
  const upNext = isResting ? currentMove : nextMove;
  const restText =
    nextMove && currentMove.rest > 0 ? formatRest(currentMove.rest) : null;
  const upNextInfo =
    isResting && currentMove ? getWorkText(currentMove) : restText;

  // the week or the program has changed while the screen was open
  if (!currentMove) {
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: "center", padding: spacing.large }}
      >
        <Button text="Kapat" onPress={navigation.goBack} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.top}>
        <View style={styles.topRow}>
          <View
            style={styles.count}
            accessible
            accessibilityLabel={`${moves.length} egzersizden ${currentMoveIndex + 1}.`}
          >
            <SwapText
              direction={textDirection}
              rollHeight={COUNT_HEIGHT}
              style={styles.countText}
            >
              {String(currentMoveIndex + 1)}
            </SwapText>
            <Text style={styles.countText}> / {moves.length}</Text>
          </View>
          <Pressable
            onPress={navigation.goBack}
            hitSlop={spacing.small}
            accessibilityRole="button"
            accessibilityLabel="Kapat"
            style={styles.close}
          >
            <Feather name="x" color={colors.text} size={24} />
          </Pressable>
        </View>
        <WorkoutProgress
          total={moves.length}
          doneCount={doneCount}
          currentIndex={currentMoveIndex}
        />
      </View>

      <View style={styles.move}>
        <View style={styles.titles}>
          <SwapText direction={textDirection} style={styles.name}>
            {isResting ? "Dinlenme" : currentMove.exersiceName}
          </SwapText>
          <SwapText
            direction={textDirection}
            delay={LINE_DELAY}
            containerStyle={styles.noteLine}
            style={styles.note}
          >
            {isResting ? "Biraz soluklanın" : getWorkText(currentMove)}
          </SwapText>
        </View>

        <Animated.View style={[styles.media, contentStyle]}>
          {rest ? (
            <RestTimer
              rest={rest}
              nextExerciseName={currentMove.exersiceName}
              sound={restSound}
              onFinish={endRest}
            />
          ) : (
            <ExerciseVideo
              video={video}
              player={player}
              hasVideo={!!currentMove.fileName}
            />
          )}
        </Animated.View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.controlsArea}>
          <LayoutAnimationConfig skipEntering skipExiting>
            {isResting ? (
              <Animated.View
                key="rest"
                entering={CONTROLS_ENTER}
                exiting={CONTROLS_LEAVE}
                style={styles.controls}
              >
                <ScalePressable
                  onPress={extendRest}
                  accessibilityLabel={`Dinlenmeyi ${EXTRA_REST_SECONDS} saniye uzat`}
                  style={styles.extend}
                >
                  <Text style={styles.extendText}>
                    +{EXTRA_REST_SECONDS} sn
                  </Text>
                </ScalePressable>
              </Animated.View>
            ) : (
              <Animated.View
                key="video"
                entering={CONTROLS_ENTER}
                exiting={CONTROLS_LEAVE}
                style={styles.controls}
              >
                <ScalePressable
                  disabled={!isPreviousMoveAvailable}
                  onPress={() => goToMove(currentMoveIndex - 1)}
                  accessibilityLabel="Önceki egzersiz"
                  style={[
                    styles.control,
                    !isPreviousMoveAvailable && styles.controlDisabled,
                  ]}
                >
                  <Feather name="skip-back" size={22} color={colors.primary} />
                </ScalePressable>

                <ScalePressable
                  onPress={toggleVideo}
                  disabled={!video.data}
                  accessibilityLabel={isPlaying ? "Duraklat" : "Oynat"}
                  style={[
                    styles.control,
                    styles.play,
                    !video.data && styles.controlDisabled,
                  ]}
                >
                  <PlayPauseIcon isPlaying={isPlaying} size={30} color="#fff" />
                </ScalePressable>

                <ScalePressable
                  disabled={!isNextMoveAvailable}
                  onPress={() => goToMove(currentMoveIndex + 1)}
                  accessibilityLabel="Sonraki egzersiz"
                  style={[
                    styles.control,
                    !isNextMoveAvailable && styles.controlDisabled,
                  ]}
                >
                  <Feather
                    name="skip-forward"
                    size={22}
                    color={colors.primary}
                  />
                </ScalePressable>
              </Animated.View>
            )}
          </LayoutAnimationConfig>
        </View>

        <View style={styles.next}>
          <SwapText
            direction={textDirection}
            delay={2 * LINE_DELAY}
            style={styles.nextName}
            numberOfLines={1}
          >
            {upNext
              ? `Sıradaki: ${upNext.exersiceName}`
              : "Son egzersizdesiniz"}
          </SwapText>
          {/* also there when it is empty: a line that is added later appears at
              once, before the text above it has left */}
          <SwapText
            direction={textDirection}
            delay={3 * LINE_DELAY}
            containerStyle={styles.nextInfoLine}
            style={styles.nextInfo}
            numberOfLines={1}
          >
            {upNextInfo ?? ""}
          </SwapText>
        </View>

        <Button
          {...getMainAction()}
          textStyle={styles.buttonText}
          isLoading={isPending}
        />
      </View>
    </SafeAreaView>
  );
};

export default WorkoutHelper;

const EXTRA_REST_SECONDS = 15;
/** Between the lines that change together, from top to bottom. */
const LINE_DELAY = 45;

const CONTROLS_ENTER = FadeIn.delay(120).duration(220);
const CONTROLS_LEAVE = FadeOut.duration(120);

const COUNT_HEIGHT = 20;
const CONTROL_SIZE = 48;
const PLAY_SIZE = 64;

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: "space-between",
  },
  top: {
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  count: {
    flexDirection: "row",
  },
  countText: {
    lineHeight: COUNT_HEIGHT,
    fontSize: 15,
    fontWeight: "600",
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  close: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  move: {
    gap: spacing.large,
  },
  titles: {
    gap: 6,
    paddingHorizontal: spacing.large,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },
  noteLine: {
    minHeight: 22,
  },
  note: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center",
    color: colors.primary,
  },
  // the timer and the video take the same place
  media: {
    height: VIDEO_HEIGHT,
    justifyContent: "center",
  },
  bottom: {
    gap: spacing.large,
    paddingHorizontal: spacing.medium,
    paddingBottom: spacing.medium,
  },
  controlsArea: {
    height: PLAY_SIZE,
  },
  controls: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.large,
  },
  control: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    borderRadius: CONTROL_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
  },
  extend: {
    minWidth: 104,
    height: CONTROL_SIZE,
    borderRadius: CONTROL_SIZE / 2,
    paddingHorizontal: spacing.large,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
  },
  extendText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  controlDisabled: {
    opacity: 0.4,
  },
  play: {
    width: PLAY_SIZE,
    height: PLAY_SIZE,
    borderRadius: PLAY_SIZE / 2,
    backgroundColor: colors.secondary,
  },
  // as high with a rest as without, the button under it must not move
  next: {
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  nextName: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  nextInfoLine: {
    minHeight: 18,
  },
  nextInfo: {
    lineHeight: 18,
    fontSize: 14,
    textAlign: "center",
    color: colors.textMuted,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
