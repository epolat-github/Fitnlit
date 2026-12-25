import AntDesign from "@expo/vector-icons/AntDesign";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import {
  Dimensions,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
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
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const IMAGE_HEIGHT = Dimensions.get("window").height * 0.4;
/** How far the sheet covers the photo. */
const SHEET_OVERLAP = 30;

const MealDetails = () => {
  const route = useRoute<RecipesStackNavigationRouteProp<"MealDetailsStack">>();
  const navigation =
    useNavigation<RecipesStackNavigationType<"MealDetailsStack">>();

  const isModal = route.name !== "MealDetailsStack";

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
  // const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  // const [selectedDaysToAddMeal, setSelectedDaysToAddMeal] = useState<number[]>(
  //   [],
  // );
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
      transform: [{ translateY: imageTranslateY }],
    };
  });

  const closeButtonStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        translateY.value,
        [0, IMAGE_HEIGHT - 100],
        [1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        {
          translateY: interpolate(
            translateY.value,
            [0, IMAGE_HEIGHT],
            [0, 5],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const onClose = () => {
    navigation.goBack();
  };

  // const closeBottomSheet = () => {
  //   setIsBottomSheetVisible(false);
  //   setSelectedDaysToAddMeal([]);
  // };

  // const toggleDayToAddMeal = (dayIndex: number) => {
  //   setSelectedDaysToAddMeal((prev) => {
  //     const newPrev = [...prev];

  //     const index = newPrev.findIndex((day) => day === dayIndex);

  //     // not selected, select
  //     if (index === -1) newPrev.push(dayIndex);
  //     else newPrev.splice(index, 1);

  //     return newPrev;
  //   });
  // };

  const closeButton = (
    <AnimatedPressable
      onPress={onClose}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={isModal ? "Kapat" : "Geri"}
      style={[
        {
          position: "absolute",
          top: 10,
          left: 10,
          zIndex: 9,
          backgroundColor: "#fff",
          borderRadius: 18,
          width: 36,
          height: 36,
          justifyContent: "center",
          alignItems: "center",
        },
        closeButtonStyle,
      ]}
    >
      <AntDesign name={isModal ? "close" : "left"} size={22} color="#000" />
    </AnimatedPressable>
  );

  const retry = () => {
    if (!meal) refetchMeal();
    if (!goals) refetchGoals();
  };

  // the list that opened this screen may know these already
  const shownMeal = meal ?? preview;
  const mealNutrition = meal ?? preview?.nutrition;

  if (!shownMeal) {
    return (
      <View style={{ flex: 1 }}>
        <FocusAwareStatusBar style="light" />
        {closeButton}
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
    <BottomSheetModalProvider>
      <View>
        <FocusAwareStatusBar style="light" />
        {closeButton}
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

            {/* {showAddButton && (
              <Button
                text="Add to my Meals"
                onPress={() => {
                  setIsBottomSheetVisible(true);
                }}
              />
            )} */}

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
                    gap: spacing.large,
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
                      gap: spacing.large,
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

                      paddingHorizontal: spacing.large,
                      paddingVertical: spacing.medium,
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
                      gap: spacing.large,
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
                          Not: tarif array olduktan sonra buradaki sayıyı
                          dinamik yap
                        </Text>
                      )}
                    </View>

                    <View
                      style={{
                        gap: spacing.large,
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

                        paddingHorizontal: spacing.large,
                        paddingVertical: spacing.medium,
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

        {/* <AnimatedBottomSheet
          closeModal={closeBottomSheet}
          open={isBottomSheetVisible}
        >
          <View
            style={{
              paddingHorizontal: spacing.medium,
              paddingVertical: spacing.medium,
              alignItems: "center",
              gap: spacing.large,
            }}
          >
            <View
              style={{
                gap: spacing.small,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                Check Your Macros!
              </Text>
              <Text
                style={{
                  textAlign: "center",
                  lineHeight: 22,
                }}
              >
                We recommend closely hitting your daily targets for best
                results. If you're confident with these changes, press
                "Confirm".
              </Text>
            </View>

            <View
              style={{
                width: "100%",
                gap: spacing.tiny,
              }}
            >
              {DAYS_LONG_EN.map((day, index) => (
                <Pressable
                  key={`day-${index}`}
                  style={{
                    flexDirection: "row",
                    width: "100%",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingVertical: spacing.medium,
                  }}
                  onPress={() => {
                    toggleDayToAddMeal(index);
                  }}
                >
                  <Text>{toFirstLetterCapital(day)}</Text>
                  <Checkbox
                    isChecked={selectedDaysToAddMeal.includes(index)}
                    onPress={() => {
                      toggleDayToAddMeal(index);
                    }}
                  />
                </Pressable>
              ))}
            </View>

            <Button
              text="Confirm"
              containerStyle={{
                backgroundColor: "green",
              }}
              disabled={selectedDaysToAddMeal.length === 0}
              onPress={closeBottomSheet}
            />
          </View>
        </AnimatedBottomSheet> */}
      </View>
    </BottomSheetModalProvider>
  );
};

export default MealDetails;
