import { useNavigation, useRoute } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import AuthHeader from "../../../components/AuthHeader";
import NewPasswordForm from "../../../components/NewPasswordForm";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import {
  AuthStackNavigationRouteProp,
  AuthStackNavigationType,
} from "../../../navigation/AuthNavigator";
import { resetPasswordByEmail } from "../../../services/auth.service";
import { spacing } from "../../../theme";

const SetupNewPassword = () => {
  const {
    params: { email, key },
  } = useRoute<AuthStackNavigationRouteProp<"SetupNewPassword">>();
  const navigation =
    useNavigation<AuthStackNavigationType<"SetupNewPassword">>();
  const { showSnackbar } = useSnackbarContext();

  const resetPassword = async (password: string) => {
    await resetPasswordByEmail({ email, key, password });

    showSnackbar("Şifreniz yenilendi, giriş yapabilirsiniz", {
      variant: "success",
    });

    navigation.reset({
      index: 1,
      routes: [{ name: "Onboarding" }, { name: "Login", params: { email } }],
    });
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ padding: spacing.medium, gap: spacing.large }}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />

      <AuthHeader
        title="Yeni şifre belirleyin"
        description="Lütfen aşağıdaki kriterleri karşılayan yeni bir şifre oluşturun."
      />

      <NewPasswordForm submitText="Şifreyi yenile" onSubmit={resetPassword} />
    </KeyboardAwareScrollView>
  );
};

export default SetupNewPassword;
