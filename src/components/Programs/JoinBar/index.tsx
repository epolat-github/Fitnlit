import Feather from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useHaptics } from "../../../hooks/useHaptics";
import { ProgramsStackNavigationType } from "../../../navigation/ProgramsStackNavigator";
import { useBoughtPrograms } from "../../../queries/boughtPrograms";
import { usePurchaseProgram } from "../../../queries/purchase";
import { colors, spacing } from "../../../theme";
import { Program } from "../../../types/programs.type";
import { formatPrice } from "../../../utils/programs";
import Button from "../../Button";
import PurchaseButton, { PAID_MS, PurchaseStep } from "../PurchaseButton";

interface JoinBarProps {
  program: Program;
  categoryId: number;
}

/** The price and the button, always at the bottom of the screen. */
const JoinBar: React.FC<JoinBarProps> = ({
  program: { id, price, week },
  categoryId,
}) => {
  const navigation =
    useNavigation<ProgramsStackNavigationType<"ProgramDetails">>();
  const { showSnackbar } = useSnackbarContext();
  const { runImpactHaptic } = useHaptics();
  const { bottom } = useSafeAreaInsets();
  const { data: ownPrograms, isPending } = useBoughtPrograms();

  const { mutateAsync: purchase } = usePurchaseProgram();
  const [step, setStep] = useState<PurchaseStep>("idle");

  const ownProgram = ownPrograms?.find(({ programId }) => programId === id);
  const isFirst = ownPrograms?.length === 0;

  const buy = async () => {
    setStep("paying");
    runImpactHaptic("Light");

    try {
      await purchase(id);
      setStep("paid");
    } catch (err: any) {
      setStep("idle");
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  useEffect(() => {
    if (step !== "paid") return;

    const timeout = setTimeout(() => {
      // the user may have gone back in the meantime
      if (!navigation.isFocused()) return;

      navigation.navigate("ProgramAdded", {
        programId: id,
        categoryId,
        isFirst,
      });
    }, PAID_MS);

    return () => clearTimeout(timeout);
  }, [categoryId, id, isFirst, navigation, step]);

  // the button is ready again when the congratulation has been closed
  useEffect(
    () =>
      navigation.addListener("focus", () =>
        setStep((current) => (current === "paid" ? "idle" : current)),
      ),
    [navigation],
  );

  return (
    <View
      style={[styles.bar, { paddingBottom: Math.max(bottom, spacing.medium) }]}
    >
      {ownProgram ? (
        <View style={styles.owned} accessible>
          <View style={styles.check}>
            <Feather name="check" size={18} color="#fff" />
          </View>
          <View style={styles.texts}>
            <Text style={styles.ownedTitle}>
              {ownProgram.isSelected
                ? "Şu an bu programdasınız"
                : "Bu program sizde var"}
            </Text>
            {!ownProgram.isSelected && (
              <Text style={styles.label}>
                Ana Ekran&apos;daki Değiştir düğmesiyle geçebilirsiniz
              </Text>
            )}
          </View>
        </View>
      ) : (
        <>
          <View style={styles.price} accessible>
            <Text style={styles.amount}>{formatPrice(price)}</Text>
            {!!week && <Text style={styles.label}>{week} hafta için</Text>}
          </View>
          {isPending ? (
            <Button text="" isLoading containerStyle={styles.button} />
          ) : (
            <PurchaseButton
              label={isFirst ? "Aramıza Hemen Katıl!" : "Programlarıma Ekle"}
              step={step}
              onPress={buy}
            />
          )}
        </>
      )}
    </View>
  );
};

export default JoinBar;

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.large,
    paddingTop: spacing.medium,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#DAD7E3",
  },
  price: {
    gap: 2,
  },
  amount: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.text,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
  },
  button: {
    flex: 1,
    width: "auto",
  },
  owned: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.medium,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  ownedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
});
