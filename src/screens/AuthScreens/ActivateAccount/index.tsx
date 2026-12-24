import { useNavigation, useRoute } from "@react-navigation/native";

import CodeVerification from "../../../components/CodeVerification";
import {
  AuthStackNavigationRouteProp,
  AuthStackNavigationType,
} from "../../../navigation/AuthNavigator";
import {
  activateAccount,
  resendActivationCode,
} from "../../../services/auth.service";

const ActivateAccount = () => {
  const navigation =
    useNavigation<AuthStackNavigationType<"ActivateAccount">>();
  const {
    params: { email, isCodeJustSent },
  } = useRoute<AuthStackNavigationRouteProp<"ActivateAccount">>();

  const submit = async (key: string) => {
    await activateAccount({ email, key });

    navigation.replace("SuccessfulRegistration", { email });
  };

  return (
    <CodeVerification
      title="Hesabınızı onaylayın"
      description={
        isCodeJustSent
          ? `${email} adresine 6 haneli bir kod gönderdik. Gelen kutunuzda yoksa spam klasörüne de bakın.`
          : `${email} adresine gönderdiğimiz 6 haneli kodu girin. Kod 3 saat geçerlidir, süresi dolduysa yenisini isteyin.`
      }
      submitText="Hesabı onayla"
      onSubmit={submit}
      onResend={() => resendActivationCode({ email })}
      isCodeJustSent={isCodeJustSent}
    />
  );
};

export default ActivateAccount;
