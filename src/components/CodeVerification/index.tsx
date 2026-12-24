import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CodeField, Cursor } from "react-native-confirmation-code-field";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { useSnackbarContext } from "../../context/SnackbarContext";
import { colors, spacing } from "../../theme";
import AuthHeader from "../AuthHeader";
import Button from "../Button";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

interface CodeVerificationProps {
  title: string;
  description: string;
  submitText: string;
  onSubmit: (code: string) => Promise<unknown>;
  onResend: () => Promise<unknown>;
  /** Set when a code was sent right before this screen opened. */
  isCodeJustSent?: boolean;
}

const CodeVerification: React.FC<CodeVerificationProps> = ({
  title,
  description,
  submitText,
  onSubmit,
  onResend,
  isCodeJustSent = true,
}) => {
  const { showSnackbar } = useSnackbarContext();

  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(
    isCodeJustSent ? RESEND_COOLDOWN_SECONDS : 0,
  );

  useEffect(() => {
    if (cooldown === 0) return;

    const timeout = setTimeout(() => setCooldown(cooldown - 1), 1000);

    return () => clearTimeout(timeout);
  }, [cooldown]);

  // codes contain letters and digits; Turkish keyboards also offer İ and ı
  const onChangeCode = (value: string) =>
    setCode(
      value
        .replace(/[İı]/g, "I")
        .replace(/[^a-z0-9]/gi, "")
        .toUpperCase(),
    );

  const submit = async () => {
    try {
      setIsLoading(true);
      await onSubmit(code);
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const resend = async () => {
    try {
      setIsResending(true);
      await onResend();

      setCode("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      showSnackbar("Yeni kod e-postanıza gönderildi", { variant: "success" });
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    } finally {
      setIsResending(false);
    }
  };

  const isResendDisabled = cooldown > 0 || isResending;

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader title={title} description={description} />

      <CodeField
        value={code}
        onChangeText={onChangeCode}
        cellCount={CODE_LENGTH}
        keyboardType="ascii-capable"
        autoCapitalize="characters"
        autoCorrect={false}
        textContentType="oneTimeCode"
        autoFocus
        renderCell={({ index, symbol, isFocused }) => (
          <View
            key={index}
            style={[
              styles.cell,
              index > 0 && styles.cellSpacing,
              isFocused && styles.focusedCell,
            ]}
          >
            <Text style={styles.cellText}>
              {symbol || (isFocused ? <Cursor /> : null)}
            </Text>
          </View>
        )}
      />

      <Button
        text={submitText}
        onPress={submit}
        isLoading={isLoading}
        disabled={code.length !== CODE_LENGTH}
      />

      <Pressable
        accessibilityRole="button"
        onPress={resend}
        disabled={isResendDisabled}
        hitSlop={spacing.small}
      >
        <Text
          style={[styles.resend, isResendDisabled && styles.resendDisabled]}
        >
          {cooldown > 0
            ? `Kodu tekrar gönder (${cooldown} sn)`
            : "Kodu tekrar gönder"}
        </Text>
      </Pressable>
    </KeyboardAwareScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.medium,
    gap: spacing.large,
  },
  cell: {
    borderRadius: spacing.medium,
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#00000030",
    justifyContent: "center",
    alignItems: "center",
  },
  cellSpacing: {
    marginLeft: spacing.small,
  },
  focusedCell: {
    borderColor: "#000",
  },
  cellText: {
    fontSize: 24,
    textAlign: "center",
  },
  resend: {
    textAlign: "center",
    fontWeight: "500",
    color: colors.primary,
  },
  resendDisabled: {
    color: "gray",
  },
});

export default CodeVerification;
