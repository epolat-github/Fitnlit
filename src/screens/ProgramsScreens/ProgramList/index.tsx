import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback } from "react";
import { FlatList } from "react-native";

import ListItemWithImage from "../../../components/ListItemWithImage";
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
      });
    },
    [navigation],
  );

  if (!programList) {
    return (
      <QueryFallback
        error={error}
        onRetry={refetch}
        loader={<SkeletonList count={4} />}
      />
    );
  }

  return (
    <FlatList
      data={programList}
      renderItem={({ item }) => (
        <ListItemWithImage
          image={item.image}
          title={item.name}
          onPress={() => navigateToProgramDetails(item.id)}
        />
      )}
      keyExtractor={(item) => `program-list-item-${item.id}`}
      initialNumToRender={3}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
        gap: spacing.large,
      }}
    />
  );
};

export default ProgramList;
