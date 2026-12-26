import { useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import IncludedList from "../../../components/Programs/IncludedList";
import JoinBar from "../../../components/Programs/JoinBar";
import SimilarPrograms from "../../../components/Programs/SimilarPrograms";
import QueryFallback from "../../../components/QueryFallback";
import DetailSkeleton from "../../../components/Skeletons/DetailSkeleton";
import usePhotoUnderHeader from "../../../hooks/usePhotoUnderHeader";
import {
  ProgramsStackNavigationRouteProp,
  ProgramsStackNavigationType,
} from "../../../navigation/ProgramsStackNavigator";
import { useProgramDetails } from "../../../queries/programs";
import { colors, spacing } from "../../../theme";

const IMAGE_HEIGHT = 300;
/** How far the sheet covers the photo. */
const SHEET_OVERLAP = 30;

const ProgramDetails = () => {
  const navigation =
    useNavigation<ProgramsStackNavigationType<"ProgramDetails">>();
  const route = useRoute<ProgramsStackNavigationRouteProp<"ProgramDetails">>();

  const { programId, categoryId } = route.params;

  const {
    data: program,
    error,
    refetch,
  } = useProgramDetails(programId, categoryId);

  const isOpened = usePhotoUnderHeader(!!program);

  if (!program) {
    return (
      <QueryFallback
        error={error}
        onRetry={refetch}
        loader={<DetailSkeleton imageHeight={IMAGE_HEIGHT} />}
      />
    );
  }

  const { name, description, image, week } = program;

  return (
    <View style={styles.screen}>
      {!isOpened && <View collapsable={false} />}
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <Image source={image} contentFit="cover" style={styles.image} />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.name}>{name}</Text>
            {!!description && (
              <Text style={styles.description}>{description}</Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Programa Neler Dahil?</Text>
            <IncludedList week={week} />
          </View>

          <SimilarPrograms
            categoryId={categoryId}
            programId={programId}
            onPress={(id) =>
              navigation.push("ProgramDetails", { programId: id, categoryId })
            }
          />
        </View>
      </ScrollView>

      <JoinBar program={program} categoryId={categoryId} />
    </View>
  );
};

export default ProgramDetails;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  image: {
    width: "100%",
    height: IMAGE_HEIGHT,
  },
  sheet: {
    gap: 32,
    marginTop: -SHEET_OVERLAP,
    paddingTop: spacing.large,
    paddingHorizontal: 20,
    paddingBottom: spacing.large,
    borderTopLeftRadius: SHEET_OVERLAP,
    borderTopRightRadius: SHEET_OVERLAP,
    backgroundColor: "#fff",
  },
  header: {
    gap: spacing.small,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.text,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
  },
  section: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
  },
});
