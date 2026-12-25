import { useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Dimensions, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import EnjoyPanel from "../../../components/Meals/EnjoyPanel";
import NutritionGoalsSection from "../../../components/NutritionGoalsSection";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonLoader from "../../../components/SkeletonLoader";
import DetailSkeleton from "../../../components/Skeletons/DetailSkeleton";
import MealRecipeSkeleton from "../../../components/Skeletons/MealRecipeSkeleton";
import NutritionGoalsSkeleton from "../../../components/Skeletons/NutritionGoalsSkeleton";
import {
  RecipesStackNavigationRouteProp,
  RecipesStackNavigationType,
} from "../../../navigation/RecipesStackNavigator";
import { useGoals } from "../../../queries/goals";
import { useMeal } from "../../../queries/meals";
import { colors, spacing } from "../../../theme";
import { NutritionGoalData } from "../../../types/nutrition.type";
import { generateNutritionGoalData } from "../../../utils/nutrition";

const AnimatedImage = Animated.createAnimatedComponent(Image);

const IMAGE_HEIGHT = Dimensions.get("window").height * 0.4;
/** How far the sheet covers the photo. */
const SHEET_OVERLAP = 30;

const MealDetails = () => {
  const route = useRoute<RecipesStackNavigationRouteProp<"MealDetailsStack">>();

  const navigation =
    useNavigation<RecipesStackNavigationType<"MealDetailsStack">>();

  const { mealId, preview } = route.params;

  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();

  const translateY = useSharedValue(0);
  const pageHeight = useSharedValue(0);
  // where the last panel starts, known once the recipe is there
  const enjoyPanelY = useSharedValue<number | null>(null);

  // true once most of the last panel is on the screen
  const isEndReached = useDerivedValue(
    () =>
      pageHeight.value > 0 &&
      enjoyPanelY.value !== null &&
      translateY.value + pageHeight.value >=
        IMAGE_HEIGHT - SHEET_OVERLAP + enjoyPanelY.value + 180,
  );

  // const [servingCount, setServingCount] = useState(1);
  const {
    data: meal,
    error: mealError,
    refetch: refetchMeal,
  } = useMeal(mealId);
  const { data: goals, error: goalsError, refetch: refetchGoals } = useGoals();

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      translateY.value = event.contentOffset.y;
    },
  });

  const imageStyle = useAnimatedStyle(() => {
    const imageTranslateY = interpolate(
      translateY.value,
      [0, IMAGE_HEIGHT / 2, IMAGE_HEIGHT],
      [0, -20, -30],
      Extrapolation.CLAMP,
    );

    return {
      // the list moves the photo along, this holds it in its place
      transform: [{ translateY: translateY.value + imageTranslateY }],
    };
  });

  const retry = () => {
    if (!meal) refetchMeal();
    if (!goals) refetchGoals();
  };

  // the list that opened this screen may know these already
  const shownMeal = meal ?? preview;
  const mealNutrition = meal ?? preview?.nutrition;

  // react-native-screens looks for a list that is the first element of the
  // screen. While the screen opens it must not find this one: it would make
  // room for the header, and the photo belongs under it.
  const [isOpened, setIsOpened] = useState(false);
  useEffect(
    () => navigation.addListener("transitionEnd", () => setIsOpened(true)),
    [navigation],
  );

  // After that it has to: iOS 26 fades the page out under the header, and the
  // photo behind it would show through.
  const isPageShown = !!shownMeal;
  useEffect(() => {
    if (isOpened && isPageShown) {
      navigation.setOptions({ scrollEdgeEffects: { top: "hidden" } });
    }
  }, [isOpened, isPageShown, navigation]);

  if (!shownMeal) {
    return (
      <View style={{ flex: 1 }}>
        <FocusAwareStatusBar style="light" />
        <QueryFallback
          error={mealError}
          onRetry={retry}
          loader={
            <DetailSkeleton imageHeight={IMAGE_HEIGHT}>
              <NutritionGoalsSkeleton />
            </DetailSkeleton>
          }
        />
      </View>
    );
  }

  // One text for now. Every line of it is a step, usually there is only one.
  const recipeSteps = (meal?.recepie ?? "")
    .split(/\r?\n/)
    .map((step) => step.trim())
    .filter(Boolean);
  const hasSteps = recipeSteps.length > 1;

  // how much of the daily goals this meal covers
  const nutritionGoalData: NutritionGoalData | undefined =
    goals &&
    mealNutrition &&
    generateNutritionGoalData({
      calorieGoal: goals.nutrition.totalCal,
      currentCalorie: mealNutrition.totalKcal,
      carbGoal: goals.nutrition.totalCarbonhydrate,
      currentCarb: mealNutrition.carbohydrate,
      fatGoal: goals.nutrition.totalFat,
      currentFat: mealNutrition.fat,
      proteinGoal: goals.nutrition.totalProtein,
      currentProtein: mealNutrition.protein,
      fibreGoal: goals.nutrition.totalFibre,
      currentFibre: mealNutrition.fibre,
    });

  return (
    <View style={{ flex: 1 }}>
      <FocusAwareStatusBar style="light" />
      {!isOpened && <View collapsable={false} />}
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onLayout={({ nativeEvent }) => {
          pageHeight.value = nativeEvent.layout.height;
        }}
        contentContainerStyle={{
          paddingTop: IMAGE_HEIGHT - SHEET_OVERLAP,
        }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <AnimatedImage
          source={{
            uri: shownMeal.fileBase64,
          }}
          style={[
            {
              position: "absolute",
              height: IMAGE_HEIGHT,
              width,
            },
            imageStyle,
          ]}
          contentFit="cover"
        />

        <View
          style={{
            backgroundColor: "#fff",
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            padding: spacing.medium,
            gap: spacing.large,

            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 11,
            },
            shadowOpacity: 0.57,
            shadowRadius: 15.19,

            elevation: 23,

            paddingBottom: bottom || 20,
          }}
        >
          <View
            style={{
              gap: spacing.small,
            }}
          >
            <Text style={{ fontSize: 24, fontWeight: "bold" }}>
              {shownMeal.name}
            </Text>
            {mealNutrition ? (
              <Text>{`${mealNutrition.totalKcal} kcal`}</Text>
            ) : (
              <SkeletonLoader
                style={{ width: 60, height: 17, borderRadius: spacing.tiny }}
              />
            )}
          </View>

          {nutritionGoalData ? (
            <NutritionGoalsSection data={nutritionGoalData} />
          ) : (
            <QueryFallback
              // without the meal, the button below asks for both again
              error={meal ? goalsError : null}
              onRetry={retry}
              loader={<NutritionGoalsSkeleton />}
            />
          )}

          {/* SERVINGS */}
          {/* <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "500",
                }}
              >
                Servings
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.medium,
                }}
              >
                <Pressable
                  disabled={servingCount === 1}
                  onPress={() => setServingCount((prev) => prev - 1)}
                >
                  <AntDesign
                    name="minuscircle"
                    color={servingCount === 1 ? "lightgray" : "gray"}
                    size={18}
                  />
                </Pressable>
                <Animated.Text
                  key={servingCount.toString()}
                  entering={FadeInDown}
                  exiting={FadeOutUp}
                  style={{
                    fontWeight: "bold",
                    fontSize: 16,
                    width: 25,
                    textAlign: "center",
                  }}
                >
                  {servingCount}
                </Animated.Text>
                <Pressable onPress={() => setServingCount((prev) => prev + 1)}>
                  <AntDesign name="pluscircle" color="gray" size={18} />
                </Pressable>
              </View>
            </View> */}

          <View
            style={{ backgroundColor: "lightgray", width: "100%", height: 1 }}
          />

          {!meal && (
            <QueryFallback
              error={mealError}
              onRetry={retry}
              loader={<MealRecipeSkeleton />}
            />
          )}

          {meal && (
            <>
              {/* INGREDIENTS */}
              <View
                style={{
                  gap: 16,
                }}
              >
                <View
                  style={{
                    gap: spacing.small,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 22,
                      fontWeight: "500",
                    }}
                  >
                    Malzemeler
                  </Text>

                  <Text
                    style={{
                      color: "gray",
                    }}
                  >
                    {meal.mealIngredientRequestDTO.length} malzeme gerekiyor
                  </Text>
                </View>
                <View
                  style={{
                    gap: 22,
                    backgroundColor: "#fff",
                    shadowColor: "#000",
                    shadowOffset: {
                      width: 0,
                      height: 1,
                    },
                    shadowOpacity: 0.22,
                    shadowRadius: 2.22,

                    elevation: 3,

                    borderRadius: 10,

                    paddingHorizontal: 16,
                    paddingVertical: 20,
                  }}
                >
                  {meal.mealIngredientRequestDTO.map((ingredient, index) => (
                    <View
                      key={`ingredient-${index}`}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ fontWeight: "500" }}>
                        {ingredient.name}
                      </Text>
                      <Text
                        style={{
                          color: colors.secondary,
                        }}
                      >
                        {ingredient.gr}gr
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* RECIPE */}
              {recipeSteps.length > 0 && (
                <View
                  style={{
                    gap: 16,
                  }}
                >
                  <View
                    style={{
                      gap: spacing.small,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 22,
                        fontWeight: "500",
                      }}
                    >
                      Tarif
                    </Text>

                    <Text style={{ color: "gray" }}>
                      Hazırlaması sadece {recipeSteps.length} adımdan oluşuyor
                    </Text>
                    {/* TODO: remove with the change it describes. Never shown to users. */}
                    {__DEV__ && (
                      <Text style={{ color: "#C2410C", fontSize: 12 }}>
                        Not: tarif array olduktan sonra buradaki sayıyı dinamik
                        yap
                      </Text>
                    )}
                  </View>

                  <View
                    style={{
                      gap: 22,
                      backgroundColor: "#fff",
                      shadowColor: "#000",
                      shadowOffset: {
                        width: 0,
                        height: 1,
                      },
                      shadowOpacity: 0.22,
                      shadowRadius: 2.22,

                      elevation: 3,

                      borderRadius: 10,

                      paddingHorizontal: 16,
                      paddingVertical: 20,
                    }}
                  >
                    {recipeSteps.map((recipeStep, index) => (
                      <View
                        key={`recipe-step-${index}`}
                        style={{
                          flexDirection: "row",
                          gap: spacing.large,
                        }}
                      >
                        {hasSteps && <Text>{index + 1}</Text>}
                        <Text
                          style={{
                            flexShrink: 1,
                          }}
                        >
                          {recipeStep}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <View
                onLayout={({ nativeEvent }) => {
                  enjoyPanelY.value = nativeEvent.layout.y;
                }}
              >
                <EnjoyPanel isReached={isEndReached} />
              </View>
            </>
          )}
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default MealDetails;
