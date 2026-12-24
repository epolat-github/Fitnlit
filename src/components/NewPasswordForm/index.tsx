import Entypo from "@expo/vector-icons/Entypo";
import { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useSnackbarContext } from "../../context/SnackbarContext";
import { spacing } from "../../theme";
import Badge from "../Badge";
import Button from "../Button";
import TextInput from "../TextInput";

interface NewPasswordFormProps {
  submitText: string;
  passwordPlaceholder?: string;
  confirmPlaceholder?: string;
  /** Blocks saving while a field outside this form is not ready. */
  disabled?: boolean;
  onSubmit: (password: string) => Promise<unknown>;
}

const NewPasswordForm: React.FC<NewPasswordFormProps> = ({
  submitText,
  passwordPlaceholder = "Şifrenizi girin",
  confirmPlaceholder = "Şifrenizi onaylayın",
  disabled = false,
  onSubmit,
}) => {
  const { showSnackbar } = useSnackbarContext();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const criteria = [
    { text: "Küçük harfler (a-z)", isSuccess: /[a-z]/.test(password) },
    { text: "Min. 8 karakter", isSuccess: password.length >= 8 },
    { text: "Büyük harfler (A-Z)", isSuccess: /[A-Z]/.test(password) },
    { text: "Sayılar", isSuccess: /\d/.test(password) },
    {
      text: "Özel karakterler (@,_*!./-)",
      isSuccess: /[@,_*!./-]/.test(password),
    },
    {
      text: "Eşleşen şifreler",
      isSuccess: password.length > 0 && password === confirmPassword,
    },
  ];

  const isFormValid = criteria.every(({ isSuccess }) => isSuccess);

  const submit = async () => {
    try {
      setIsLoading(true);
      await onSubmit(password);
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const renderVisibilityToggle = () => (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={
        isPasswordVisible ? "Şifreyi gizle" : "Şifreyi göster"
      }
      onPress={() => setIsPasswordVisible((prev) => !prev)}
    >
      <Entypo
        name={isPasswordVisible ? "eye" : "eye-with-line"}
        size={20}
        color="gray"
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.inputs}>
        <TextInput
          onChangeText={setPassword}
          value={password}
          placeholder={passwordPlaceholder}
          autoCapitalize="none"
          autoComplete="new-password"
          secureTextEntry={!isPasswordVisible}
          maxLength={50}
          rightIcon={renderVisibilityToggle}
        />

        <TextInput
          onChangeText={setConfirmPassword}
          value={confirmPassword}
          placeholder={confirmPlaceholder}
          autoCapitalize="none"
          autoComplete="new-password"
          secureTextEntry={!isPasswordVisible}
          maxLength={50}
          enterKeyHint="done"
        />
      </View>

      <View style={styles.criteria}>
        {criteria.map(({ text, isSuccess }) => (
          <Badge key={text} text={text} isSuccess={isSuccess} />
        ))}
      </View>

      <Button
        text={submitText}
        onPress={submit}
        disabled={disabled || !isFormValid}
        isLoading={isLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.large,
  },
  inputs: {
    gap: spacing.small,
  },
  criteria: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.medium,
  },
});

export default NewPasswordForm;
