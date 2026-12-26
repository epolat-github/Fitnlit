import { StackActions, useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "../../../components/Button";
import ProgramOption from "../../../components/Home/ProgramOption";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonLoader from "../../../components/SkeletonLoader";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";
import {
  useBoughtPrograms,
  useSelectProgram,
} from "../../../queries/boughtPrograms";
import { colors, spacing } from "../../../theme";
import { BoughtProgram } from "../../../types/boughtPrograms.type";

/** Switches between the programs of the user. */
const ProgramSelector = () => {
  const navigation =
    useNavigation<HomeStackNavigationType<"ProgramSelector">>();
  const { bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { showSnackbar } = useSnackbarContext();

  const { data: programs, error, refetch } = useBoughtPrograms();
  const { mutateAsync: selectProgram, isPending } = useSelectProgram();

  // marked at once, before the server has answered
  const [chosenId, setChosenId] = useState<number | null>(null);
  const savedId = programs?.find((p) => p.isSelected)?.id;
  const selectedId = chosenId ?? savedId;

  // The active program comes first, further down it could be cut off. Decided
  // once: the list must not move under the finger when another one is chosen.
  const [firstId, setFirstId] = useState(savedId);
  if (firstId === undefined && savedId !== undefined) setFirstId(savedId);

  /** What is open in the other tabs belongs to the old program. */
  const closeOtherScreens = () => {
    const tabs = navigation.getParent();

    tabs?.getState().routes.forEach(({ state }) => {
      if (state?.key && state.key !== navigation.getState().key && state.index)
        tabs.dispatch({ ...StackActions.popToTop(), target: state.key });
    });
  };

  const choose = async ({ id }: BoughtProgram) => {
    if (id === selectedId) {
      navigation.goBack();
      return;
    }

    setChosenId(id);

    try {
      await selectProgram(id);
      closeOtherScreens();
      // Home shows the new program behind the sheet
      navigation.goBack();
    } catch (err: any) {
      setChosenId(null);
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  const renderPrograms = () => {
    if (!programs) {
      return (
        <QueryFallback
          error={error}
          onRetry={refetch}
          loader={
            <View style={styles.list}>
              {[0, 1].map((row) => (
                <SkeletonLoader key={row} style={styles.skeleton} />
              ))}
            </View>
          }
        />
      );
    }

    if (programs.length === 0) {
      return (
        <Text style={styles.description}>
          Henüz bir programınız yok. Size uygun olanı seçerek başlayın.
        </Text>
      );
    }

    const sortedPrograms = [
      ...programs.filter(({ id }) => id === firstId),
      ...programs.filter(({ id }) => id !== firstId),
    ];

    return (
      // Kept as a view of its own: react-native-screens gives a list that is
      // directly in the sheet the size of the whole sheet.
      <View collapsable={false}>
        <ScrollView
          style={{ maxHeight: height * 0.5 }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          // a short list belongs to the sheet and must not move by itself
          alwaysBounceVertical={false}
          accessibilityRole="radiogroup"
        >
          {sortedPrograms.map((program) => (
            <ProgramOption
              key={program.id}
              program={program}
              isSelected={program.id === selectedId}
              disabled={isPending}
              onPress={() => choose(program)}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  const hasPrograms = !!programs?.length;

  return (
    <View
      style={[
        styles.container,
        // iOS keeps the sheet above the edge of the screen itself
        { paddingBottom: Platform.OS === "ios" ? 0 : bottom + spacing.small },
      ]}
    >
      <Text style={styles.title}>
        {hasPrograms ? "Programınızı seçin" : "Programlarınız"}
      </Text>

      {renderPrograms()}

      <Button
        text="Yeni Programlara Göz Atın"
        containerStyle={hasPrograms ? styles.quietButton : undefined}
        textStyle={hasPrograms ? styles.quietButtonText : styles.buttonText}
        onPress={() => {
          // not disabled: it would turn gray for a moment
          if (!isPending) navigation.navigate("ProgramsStack");
        }}
      />
    </View>
  );
};

export default ProgramSelector;

const styles = StyleSheet.create({
  container: {
    gap: spacing.large,
    paddingTop: 36,
    paddingHorizontal: spacing.large,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: colors.textMuted,
  },
  list: {
    gap: spacing.medium,
  },
  // as high as a program
  skeleton: {
    height: 83,
    borderRadius: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  quietButton: {
    backgroundColor: colors.tint,
  },
  quietButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
});
