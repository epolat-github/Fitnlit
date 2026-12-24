import { useNavigation, useRoute } from "@react-navigation/native";

import CodeVerification from "../../../components/CodeVerification";
import {
  AuthStackNavigationRouteProp,
  AuthStackNavigationType,
} from "../../../navigation/AuthNavigator";
import {
  checkForgotPasswordKey,
  generateForgotPasswordKey,
} from "../../../services/auth.service";

const CheckForgotPasswordKey = () => {
  const navigation =
    useNavigation<AuthStackNavigationType<"CheckForgotPasswordKey">>();
  const {
    params: { email },
  } = useRoute<AuthStackNavigationRouteProp<"CheckForgotPasswordKey">>();

  const submit = async (key: string) => {
    await checkForgotPasswordKey({ email, key });

    navigation.navigate("SetupNewPassword", { email, key });
  };

  return (
    <CodeVerification
      title="Kodu girin"
      description={`${email} adresine kayıtlı bir hesap varsa 6 haneli bir kod gönderdik. Kod 20 dakika geçerlidir.`}
      submitText="Devam et"
      onSubmit={submit}
      onResend={() => generateForgotPasswordKey({ email })}
    />
  );
};

export default CheckForgotPasswordKey;
