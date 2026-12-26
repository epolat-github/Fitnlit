import { useNavigation } from "@react-navigation/native";
import { useCallback } from "react";
import { FlatList, Text } from "react-native";

import PhotoCard from "../../../components/Programs/PhotoCard";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import { ProgramsStackNavigationType } from "../../../navigation/ProgramsStackNavigator";
import { useProgramCategories } from "../../../queries/programs";
import { spacing } from "../../../theme";

const CARD_HEIGHT = 152;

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
        loader={
          <SkeletonList
            count={5}
            style={{ height: CARD_HEIGHT, borderRadius: 16 }}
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
      data={programCategories}
      renderItem={({ item }) => (
        <PhotoCard
          image={item.image}
          title={item.name}
          height={CARD_HEIGHT}
          onPress={() => navigateToProgramList(item.id)}
        >
          <Text style={{ color: "#E6E2F5", fontSize: 14 }}>
            {item.programCount
              ? `${item.programCount} program`
              : "Henüz program yok"}
          </Text>
        </PhotoCard>
      )}
      keyExtractor={(item) => `program-category-item-${item.id}`}
      initialNumToRender={5}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        padding: spacing.medium,
        gap: spacing.medium,
      }}
    />
  );
};

export default ProgramCategories;
