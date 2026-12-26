import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";

import { spacing } from "../../../theme";
import { Program } from "../../../types/programs.type";
import { formatPrice } from "../../../utils/programs";
import PhotoCard from "../PhotoCard";

export const PROGRAM_CARD_HEIGHT = 184;

interface ProgramCardProps {
  program: Program;
  /** Without the description, for a row of programs. */
  isSmall?: boolean;
  onPress: () => void;
}

/** A program of the catalog. */
const ProgramCard: React.FC<ProgramCardProps> = ({
  program: { name, image, description, week, price },
  isSmall,
  onPress,
}) => {
  const duration = week ? `${week} hafta` : undefined;
  const cost = price ? formatPrice(price) : undefined;

  return (
    <PhotoCard
      title={name}
      image={image}
      height={isSmall ? 140 : PROGRAM_CARD_HEIGHT}
      isSmall={isSmall}
      accessibilityLabel={[name, !isSmall && description, duration, cost]
        .filter(Boolean)
        .join(", ")}
      onPress={onPress}
    >
      {!isSmall && !!description && (
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
      )}
      <View style={styles.facts}>
        {duration && (
          <View style={styles.duration}>
            <Feather name="calendar" size={15} color="#fff" />
            <Text style={styles.fact}>{duration}</Text>
          </View>
        )}
        {cost && (
          <Text style={isSmall ? styles.fact : styles.price}>{cost}</Text>
        )}
      </View>
    </PhotoCard>
  );
};

export default ProgramCard;

const styles = StyleSheet.create({
  description: {
    maxWidth: "80%",
    color: "#E6E2F5",
    fontSize: 14,
    lineHeight: 20,
  },
  facts: {
    minHeight: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.tiny,
  },
  duration: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  fact: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  price: {
    marginLeft: "auto",
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
