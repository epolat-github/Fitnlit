import { useNavigation } from "@react-navigation/native";
import { useCallback } from "react";
import { FlatList } from "react-native";

import ListItemWithImage from "../../../components/ListItemWithImage";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import { RecipesStackNavigationType } from "../../../navigation/RecipesStackNavigator";
import { useMealCategories } from "../../../queries/meals";
import { spacing } from "../../../theme";

const MealCategories = () => {
  const navigation =
    useNavigation<RecipesStackNavigationType<"MealCategories">>();

  const { data: mealCategories, error, refetch } = useMealCategories();

  const navigateToMealList = useCallback(
    (categoryId: number) => {
      navigation.navigate("MealList", {
        categoryId,
      });
    },
    [navigation],
  );

  if (!mealCategories) {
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
      data={mealCategories}
      renderItem={({ item }) => (
        <ListItemWithImage
          image={item.image}
          title={item.name}
          onPress={() => navigateToMealList(item.id)}
        />
      )}
      keyExtractor={(item) => `meal-category-item-${item.id}`}
      initialNumToRender={3}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
        gap: spacing.large,
      }}
    />
  );
};

export default MealCategories;
