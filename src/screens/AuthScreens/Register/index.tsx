import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigation } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";
import * as yup from "yup";

import Acknowledgement from "../../../components/Acknowledgement";
import AuthHeader from "../../../components/AuthHeader";
import Button from "../../../components/Button";
import KeyboardAwareScrollView from "../../../components/KeyboardAwareScrollView";
import SegmentedControl from "../../../components/SegmentedControl";
import TextInput, { TextInputRef } from "../../../components/TextInput";
import { useHaptics } from "../../../hooks/useHaptics";
import { AuthStackNavigationType } from "../../../navigation/AuthNavigator";
import { spacing } from "../../../theme";
import { GENDER } from "../../../types/auth.type";
import { splitFullName } from "../../../utils/text";

const GENDER_OPTIONS = [
  { label: "Kadın", value: GENDER.FEMALE },
  { label: "Erkek", value: GENDER.MALE },
];

const schema = yup
  .object({
    email: yup
      .string()
      .trim()
      .email("Lütfen geçerli bir e-posta girin")
      .max(320)
      .required("Lütfen e-posta girin"),
    fullName: yup
      .string()
      .required("Lütfen isminizi ve soyisminizi girin")
      .test("full-name", "Lütfen isminizi ve soyisminizi girin", (value) => {
        const { firstName, lastName } = splitFullName(value);

        return !!firstName && !!lastName;
      }),
    gender: yup
      .number<GENDER>()
      .oneOf([GENDER.FEMALE, GENDER.MALE])
      .required("Lütfen cinsiyetinizi seçin"),
  })
  .required();

type Schema = yup.InferType<typeof schema>;

const Register = () => {
  const haptics = useHaptics();
  const navigation = useNavigation<AuthStackNavigationType<"Register">>();

  const fullNameRef = useRef<TextInputRef>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<Schema>({
    resolver: yupResolver(schema),
    mode: "onTouched",
  });

  useEffect(() => {
    const unsubscribe = navigation.addListener("transitionEnd", () => {
      if (fullNameRef.current) {
        fullNameRef.current.focus();
      }
    });

    return unsubscribe;
  }, [navigation]);

  const navigateToSetupPassword = (data: Schema) => {
    const { email, fullName, gender } = data;

    haptics.runNavigateHaptic();

    navigation.navigate("SetupPassword", {
      email,
      ...splitFullName(fullName),
      gender,
    });
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ padding: spacing.medium, gap: spacing.large }}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />

      <AuthHeader
        title="Kayıt Ol"
        description="Antrenman yapmak ve sağlıklı beslenmek için aramıza katılın!"
      />

      <View style={{ gap: spacing.small }}>
        {/* full name */}
        <Controller
          name="fullName"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              ref={fullNameRef}
              onChangeText={onChange}
              onBlur={onBlur}
              value={value}
              placeholder="İsim Soyisim"
              autoCapitalize="words"
              autoComplete="name"
              maxLength={60}
              error={errors.fullName?.message}
            />
          )}
        />

        {/* email */}
        <Controller
          name="email"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              onChangeText={onChange}
              value={value}
              onBlur={onBlur}
              autoCapitalize="none"
              placeholder="E-postanızı girin"
              keyboardType="email-address"
              autoComplete="email"
              maxLength={320}
              error={errors.email?.message}
            />
          )}
        />

        {/* gender */}
        <Controller
          name="gender"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SegmentedControl
              size="large"
              accessibilityLabel="Cinsiyet"
              options={GENDER_OPTIONS}
              value={value}
              onChange={onChange}
            />
          )}
        />
      </View>

      <Button
        text="İleri"
        disabled={!isValid}
        onPress={handleSubmit(navigateToSetupPassword)}
      />

      <Acknowledgement />
    </KeyboardAwareScrollView>
  );
};

export default Register;
