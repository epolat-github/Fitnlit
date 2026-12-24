import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback } from "react";
import { FlatList } from "react-native";

import ListItemWithImage from "../../../components/ListItemWithImage";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import {
  RecipesStackNavigationRouteProp,
  RecipesStackNavigationType,
} from "../../../navigation/RecipesStackNavigator";
import { useMealsByCategory } from "../../../queries/meals";
import { spacing } from "../../../theme";

const MealList = () => {
  const route = useRoute<RecipesStackNavigationRouteProp<"MealList">>();
  const navigation = useNavigation<RecipesStackNavigationType<"MealList">>();

  const { categoryId } = route.params;

  const { data: mealList, error, refetch } = useMealsByCategory(categoryId);

  const navigateToMealDetails = useCallback(
    (mealId: number) => {
      navigation.navigate("MealDetailsStack", {
        mealId,
      });
    },
    [navigation],
  );

  if (!mealList) {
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
      data={mealList}
      renderItem={({ item }) => (
        <ListItemWithImage
          image={item.image}
          title={item.name}
          onPress={() => navigateToMealDetails(item.id)}
        />
      )}
      keyExtractor={(item) => `meal-list-item-${item.id}`}
      initialNumToRender={3}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
        gap: spacing.large,
      }}
    />
  );
};

export default MealList;
