import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";

import AuthHeader from "../../../components/AuthHeader";
import Button from "../../../components/Button";
import KeyboardAwareScrollView from "../../../components/KeyboardAwareScrollView";
import TextInput from "../../../components/TextInput";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import {
  AuthStackNavigationRouteProp,
  AuthStackNavigationType,
} from "../../../navigation/AuthNavigator";
import { generateForgotPasswordKey } from "../../../services/auth.service";
import { spacing } from "../../../theme";

const schema = yup
  .object({
    email: yup
      .string()
      .trim()
      .email("Lütfen geçerli bir e-posta girin")
      .required("Lütfen e-posta girin"),
  })
  .required();

type Schema = yup.InferType<typeof schema>;

const ForgotPassword = () => {
  const navigation = useNavigation<AuthStackNavigationType<"ForgotPassword">>();
  const { params } = useRoute<AuthStackNavigationRouteProp<"ForgotPassword">>();
  const { showSnackbar } = useSnackbarContext();

  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Schema>({
    resolver: yupResolver(schema),
    defaultValues: { email: params?.email ?? "" },
  });

  const sendResetCode = async ({ email }: Schema) => {
    try {
      setIsLoading(true);
      await generateForgotPasswordKey({ email });

      navigation.navigate("CheckForgotPasswordKey", { email });
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ padding: spacing.medium, gap: spacing.large }}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader
        title="Şifremi unuttum"
        description="Kayıtlı e-posta adresinizi girin, size şifrenizi yenilemeniz için bir kod gönderelim."
      />

      <Controller
        name="email"
        control={control}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            autoFocus
            onChangeText={onChange}
            onBlur={onBlur}
            value={value}
            placeholder="E-posta adresi girin"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            maxLength={320}
            error={errors.email?.message}
          />
        )}
      />

      <Button
        text="Kod gönder"
        onPress={handleSubmit(sendResetCode)}
        isLoading={isLoading}
      />
    </KeyboardAwareScrollView>
  );
};

export default ForgotPassword;
