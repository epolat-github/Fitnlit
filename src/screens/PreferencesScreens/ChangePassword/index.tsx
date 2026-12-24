import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import NewPasswordForm from "../../../components/NewPasswordForm";
import TextInput from "../../../components/TextInput";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import useToken from "../../../hooks/useToken";
import { PreferencesStackNavigationType } from "../../../navigation/PreferencesStackNavigator";
import { changePassword } from "../../../services/auth.service";
import { spacing } from "../../../theme";

const ChangePassword = () => {
  const navigation =
    useNavigation<PreferencesStackNavigationType<"ChangePassword">>();
  const token = useToken();
  const { showSnackbar } = useSnackbarContext();

  const [oldPassword, setOldPassword] = useState("");

  const submit = async (newPassword: string) => {
    if (!token) return;

    if (newPassword === oldPassword) {
      throw new Error("Yeni şifreniz mevcut şifrenizden farklı olmalı.");
    }

    try {
      await changePassword({ oldPassword, newPassword }, token);
    } catch (err: any) {
      // The form has checked the new password, so a rejection is about the
      // current one. The API's own message does not say that.
      if (err?.code === "Change Password") {
        throw new Error("Mevcut şifrenizi yanlış girdiniz.");
      }

      throw err;
    }

    showSnackbar("Şifreniz değiştirildi", { variant: "success" });
    navigation.goBack();
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ padding: spacing.medium, gap: spacing.small }}
      keyboardShouldPersistTaps="handled"
    >
      <TextInput
        autoFocus
        onChangeText={setOldPassword}
        value={oldPassword}
        placeholder="Mevcut şifreniz"
        autoCapitalize="none"
        autoComplete="current-password"
        secureTextEntry
        maxLength={50}
      />

      <NewPasswordForm
        submitText="Şifreyi değiştir"
        passwordPlaceholder="Yeni şifreniz"
        confirmPlaceholder="Yeni şifreniz (tekrar)"
        disabled={!oldPassword}
        onSubmit={submit}
      />
    </KeyboardAwareScrollView>
  );
};

export default ChangePassword;
