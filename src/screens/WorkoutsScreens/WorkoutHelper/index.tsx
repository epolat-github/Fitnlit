import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useEventListener } from "expo";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "../../../components/Button";
import ScalePressable from "../../../components/ScalePressable";
import ExerciseVideo from "../../../components/Workouts/ExerciseVideo";
import WorkoutProgress from "../../../components/Workouts/WorkoutProgress";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import useContentSlide from "../../../hooks/useContentSlide";
import useExercisePlayer from "../../../hooks/useExercisePlayer";
import useFinishWorkout from "../../../hooks/useFinishWorkout";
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
import { formatRest, getDoneCount } from "../../../utils/workouts";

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
  const { slide, contentStyle } = useContentSlide();
  const [isPlaying, setIsPlaying] = useState(false);

  const currentMove = moves[currentMoveIndex];
  const nextMove = moves[currentMoveIndex + 1];

  const isPreviousMoveAvailable = currentMoveIndex > 0;
  const isNextMoveAvailable = !!nextMove;

  const { video, player } = useExercisePlayer(currentMove);
  // loaded early, so that the next exercise starts without waiting
  useExerciseVideo(video.data ? nextMove : undefined);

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

  const goToMove = (index: number) => {
    slide(index > currentMoveIndex ? 1 : -1, () => setCurrentMoveIndex(index));
  };

  const completeMove = () => {
    const nextIndex = currentMoveIndex + 1;

    slide(1, () => {
      setCurrentMoveIndex(nextIndex);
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

  const getMainAction = () => {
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
          <Text style={styles.count}>
            {currentMoveIndex + 1} / {moves.length}
          </Text>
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

      <Animated.View style={[styles.move, contentStyle]}>
        <View style={styles.titles}>
          <Text style={styles.name}>{currentMove.exersiceName}</Text>
          {!!currentMove.note && (
            <Text style={styles.note}>{currentMove.note}</Text>
          )}
        </View>

        <ExerciseVideo
          video={video}
          player={player}
          hasVideo={!!currentMove.fileName}
        />
      </Animated.View>

      <View style={styles.bottom}>
        <View style={styles.controls}>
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
            <Feather
              name={isPlaying ? "pause" : "play"}
              size={26}
              color="#fff"
              // the triangle looks off center without it
              style={!isPlaying && styles.playIcon}
            />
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
            <Feather name="skip-forward" size={22} color={colors.primary} />
          </ScalePressable>
        </View>

        <View style={styles.next}>
          <Text style={styles.nextName} numberOfLines={1}>
            {nextMove
              ? `Sıradaki: ${nextMove.exersiceName}`
              : "Son egzersizdesiniz"}
          </Text>
          {nextMove && currentMove.rest > 0 && (
            <Text style={styles.nextRest}>{formatRest(currentMove.rest)}</Text>
          )}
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
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.large,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },
  note: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    color: colors.primary,
  },
  bottom: {
    gap: spacing.large,
    paddingHorizontal: spacing.medium,
    paddingBottom: spacing.medium,
  },
  controls: {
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
  controlDisabled: {
    opacity: 0.4,
  },
  play: {
    width: PLAY_SIZE,
    height: PLAY_SIZE,
    borderRadius: PLAY_SIZE / 2,
    backgroundColor: colors.secondary,
  },
  playIcon: {
    marginLeft: 3,
  },
  // as high with a rest as without, the button under it must not move
  next: {
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  nextName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  nextRest: {
    fontSize: 14,
    color: colors.textMuted,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
