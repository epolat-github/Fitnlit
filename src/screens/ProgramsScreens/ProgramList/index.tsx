import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback } from "react";
import { FlatList } from "react-native";

import ProgramCard, {
  PROGRAM_CARD_HEIGHT,
} from "../../../components/Programs/ProgramCard";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import {
  ProgramsStackNavigationRouteProp,
  ProgramsStackNavigationType,
} from "../../../navigation/ProgramsStackNavigator";
import { useProgramsByCategory } from "../../../queries/programs";
import { spacing } from "../../../theme";

const ProgramList = () => {
  const navigation =
    useNavigation<ProgramsStackNavigationType<"ProgramList">>();
  const route = useRoute<ProgramsStackNavigationRouteProp<"ProgramList">>();

  const { categoryId } = route.params;

  const {
    data: programList,
    error,
    refetch,
  } = useProgramsByCategory(categoryId);

  const navigateToProgramDetails = useCallback(
    (programId: number) => {
      navigation.navigate("ProgramDetails", {
        programId,
        categoryId,
      });
    },
    [navigation, categoryId],
  );

  if (!programList) {
    return (
      <QueryFallback
        error={error}
        onRetry={refetch}
        loader={
          <SkeletonList
            count={4}
            style={{ height: PROGRAM_CARD_HEIGHT, borderRadius: 16 }}
            contentContainerStyle={{
              padding: spacing.medium,
              gap: spacing.medium,
            }}
          />
        }
      />
    );
  }

  return (
    <FlatList
      data={programList}
      renderItem={({ item }) => (
        <ProgramCard
          program={item}
          onPress={() => navigateToProgramDetails(item.id)}
        />
      )}
      keyExtractor={(item) => `program-list-item-${item.id}`}
      initialNumToRender={4}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        padding: spacing.medium,
        gap: spacing.medium,
      }}
    />
  );
};

export default ProgramList;
