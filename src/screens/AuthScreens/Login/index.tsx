import Entypo from "@expo/vector-icons/Entypo";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigation, useRoute } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import * as yup from "yup";

import AuthHeader from "../../../components/AuthHeader";
import Button from "../../../components/Button";
import KeyboardAwareScrollView from "../../../components/KeyboardAwareScrollView";
import TextInput, { TextInputRef } from "../../../components/TextInput";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useAppDispatch } from "../../../hooks/useAppDispatch";
import { useHaptics } from "../../../hooks/useHaptics";
import {
  AuthStackNavigationRouteProp,
  AuthStackNavigationType,
} from "../../../navigation/AuthNavigator";
import { loginAction } from "../../../slices/authSlice";
import { colors, spacing } from "../../../theme";
import { isNotActivatedError } from "../../../utils/auth";

const schema = yup
  .object({
    email: yup
      .string()
      .trim()
      .email("Lütfen geçerli bir e-posta girin")
      .required("Lütfen e-posta girin"),
    password: yup.string().required("Lütfen şifrenizi girin"),
  })
  .required();

type Schema = yup.InferType<typeof schema>;

const Login = () => {
  const dispatch = useAppDispatch();
  const haptics = useHaptics();
  const navigation = useNavigation<AuthStackNavigationType<"Login">>();
  const { params } = useRoute<AuthStackNavigationRouteProp<"Login">>();
  const { showSnackbar } = useSnackbarContext();

  const initialEmail = params?.email ?? "";

  const emailRef = useRef<TextInputRef>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = useForm<Schema>({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    defaultValues: { email: initialEmail, password: "" },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener("transitionEnd", () => {
      if (!initialEmail && emailRef.current) {
        emailRef.current.focus();
      }
    });

    return unsubscribe;
  }, [initialEmail, navigation]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setTimeout(() => {
        reset();
      }, 1000);
    });

    return unsubscribe;
  }, [navigation, reset]);

  const login = async (data: Schema) => {
    const { email, password } = data;

    setIsLoading(true);

    try {
      await dispatch(
        loginAction({
          userNameOrEmail: email,
          password,
          rememberMe: true,
        }),
      ).unwrap();

      haptics.runNavigateHaptic();

      setIsLoading(false);
    } catch (err: any) {
      if (isNotActivatedError(err)) {
        setIsLoading(false);
        navigation.navigate("ActivateAccount", {
          email,
          isCodeJustSent: false,
        });
        return;
      }

      showSnackbar(err?.message, {
        variant: "error",
      });
      setIsLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate("Register");
  };

  const navigateToForgotPassword = () => {
    navigation.navigate("ForgotPassword", { email: getValues("email") });
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ padding: spacing.medium, gap: spacing.large }}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />

      <AuthHeader title="Giriş Yap" description="Hesabınıza giriş yapın!" />

      <View style={{ gap: spacing.small }}>
        <Controller
          name="email"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              ref={emailRef}
              onChangeText={onChange}
              value={value}
              onBlur={onBlur}
              placeholder="E-posta adresi girin"
              autoComplete="email"
              keyboardType="email-address"
              maxLength={320}
              error={errors.email?.message}
              autoCapitalize="none"
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              onChangeText={onChange}
              value={value}
              onBlur={onBlur}
              placeholder="Şifrenizi girin"
              autoCapitalize="none"
              autoComplete="password"
              maxLength={50}
              error={errors.password?.message}
              secureTextEntry={!isPasswordVisible}
              rightIcon={() => (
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
              )}
            />
          )}
        />

        <Pressable
          accessibilityRole="button"
          style={{ alignSelf: "flex-end" }}
          hitSlop={spacing.small}
          onPress={navigateToForgotPassword}
        >
          <Text style={{ color: colors.primary, fontWeight: "500" }}>
            Şifremi unuttum
          </Text>
        </Pressable>
      </View>

      <Button
        text="Giriş yap"
        onPress={handleSubmit(login)}
        isLoading={isLoading}
      />

      <View style={{ flexDirection: "row", gap: 4, justifyContent: "center" }}>
        <Text>Hesabınız yok mu?</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing.small}
          onPress={navigateToRegister}
        >
          <Text style={{ color: colors.primary, fontWeight: "500" }}>
            Aramıza Katılın!
          </Text>
        </Pressable>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default Login;
