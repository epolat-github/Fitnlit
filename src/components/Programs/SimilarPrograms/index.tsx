import { ScrollView, StyleSheet, Text, View } from "react-native";

import { useProgramsByCategory } from "../../../queries/programs";
import { colors, spacing } from "../../../theme";
import ProgramCard from "../ProgramCard";

interface SimilarProgramsProps {
  categoryId: number;
  /** The program that is open. */
  programId: number;
  onPress: (programId: number) => void;
}

/** The other programs of the category, side by side. */
const SimilarPrograms: React.FC<SimilarProgramsProps> = ({
  categoryId,
  programId,
  onPress,
}) => {
  const { data } = useProgramsByCategory(categoryId);
  const programs = data?.filter(({ id }) => id !== programId);

  if (!programs?.length) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Benzer Programlar</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        // from edge to edge, the page has a padding
        style={styles.scroll}
      >
        {programs.map((program) => (
          <View key={program.id} style={styles.card}>
            <ProgramCard
              program={program}
              isSmall
              onPress={() => onPress(program.id)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default SimilarPrograms;

const styles = StyleSheet.create({
  section: {
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
  },
  scroll: {
    marginHorizontal: -20,
  },
  row: {
    gap: spacing.medium,
    paddingHorizontal: 20,
  },
  card: {
    width: 236,
  },
});
