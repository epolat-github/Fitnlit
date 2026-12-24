import { useNavigation } from "@react-navigation/native";
import { useCallback } from "react";
import { FlatList } from "react-native";

import ListItemWithImage from "../../../components/ListItemWithImage";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import { ProgramsStackNavigationType } from "../../../navigation/ProgramsStackNavigator";
import { useProgramCategories } from "../../../queries/programs";
import { spacing } from "../../../theme";

const ProgramCategories = () => {
  const navigation =
    useNavigation<ProgramsStackNavigationType<"ProgramCategories">>();

  const { data: programCategories, error, refetch } = useProgramCategories();

  const navigateToProgramList = useCallback(
    (categoryId: number) => {
      navigation.navigate("ProgramList", {
        categoryId,
      });
    },
    [navigation],
  );

  if (!programCategories) {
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
      data={programCategories}
      renderItem={({ item }) => (
        <ListItemWithImage
          image={item.image}
          title={item.name}
          onPress={() => navigateToProgramList(item.id)}
        />
      )}
      keyExtractor={(item) => `program-category-item-${item.id}`}
      initialNumToRender={3}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
        gap: spacing.large,
      }}
    />
  );
};

export default ProgramCategories;
