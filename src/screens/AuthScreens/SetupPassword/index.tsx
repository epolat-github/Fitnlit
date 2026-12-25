import { useNavigation, useRoute } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";

import AuthHeader from "../../../components/AuthHeader";
import KeyboardAwareScrollView from "../../../components/KeyboardAwareScrollView";
import NewPasswordForm from "../../../components/NewPasswordForm";
import { useAppDispatch } from "../../../hooks/useAppDispatch";
import {
  AuthStackNavigationRouteProp,
  AuthStackNavigationType,
} from "../../../navigation/AuthNavigator";
import { registerAction } from "../../../slices/authSlice";
import { spacing } from "../../../theme";

const SetupPassword = () => {
  const {
    params: { email, firstName, lastName, gender },
  } = useRoute<AuthStackNavigationRouteProp<"SetupPassword">>();
  const navigation = useNavigation<AuthStackNavigationType<"SetupPassword">>();
  const dispatch = useAppDispatch();

  const register = async (password: string) => {
    await dispatch(
      registerAction({
        email,
        firstName,
        lastName,
        password,
        passwordConfirm: password,
        userName: "",
        birthDate: null,
        phoneNumber: "",
        gender,
        profilePicture: "",
      }),
    ).unwrap();

    // the account exists now, so going back to the form makes no sense
    navigation.reset({
      index: 1,
      routes: [
        { name: "Onboarding" },
        { name: "ActivateAccount", params: { email, isCodeJustSent: true } },
      ],
    });
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ padding: spacing.medium, gap: spacing.large }}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />

      <AuthHeader
        title="Bir şifre belirleyin"
        description={`Aramıza hoş geldin, ${firstName}! Lütfen aşağıdaki kriterleri içeren güvenli bir şifre oluştur.`}
      />

      <NewPasswordForm submitText="Kaydınızı tamamlayın" onSubmit={register} />
    </KeyboardAwareScrollView>
  );
};

export default SetupPassword;
