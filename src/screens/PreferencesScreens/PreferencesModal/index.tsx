import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import Avatar from "../../../components/Avatar";
import Divider from "../../../components/Divider";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useAppDispatch } from "../../../hooks/useAppDispatch";
import useProfile from "../../../hooks/useProfile";
import { PreferencesStackNavigationType } from "../../../navigation/PreferencesStackNavigator";
import { deleteAccountAction, logoutAction } from "../../../slices/authSlice";
import { spacing } from "../../../theme";
import { SUPPORT_MAIL } from "../../../utils/config";

interface MenuItemType {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => unknown;
  disabled?: boolean;
}

const MenuItem: React.FC<MenuItemType> = (props) => {
  const { icon, onPress, subtitle, title, disabled } = props;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={{
        flexDirection: "row",
        paddingHorizontal: spacing.large,
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          gap: spacing.large,
          alignItems: "center",
        }}
      >
        {icon}
        <View style={{ gap: spacing.tiny }}>
          <Text>{title}</Text>
          <Text style={{ color: "gray" }}>{subtitle}</Text>
        </View>
      </View>

      <FontAwesome5 name="chevron-right" size={16} color="black" />
    </Pressable>
  );
};

const PreferencesModal = () => {
  const dispatch = useAppDispatch();

  const navigation =
    useNavigation<PreferencesStackNavigationType<"PreferencesModal">>();

  const profile = useProfile();
  const { showSnackbar } = useSnackbarContext();

  const [isDeleting, setIsDeleting] = useState(false);

  const logoutHandler = () => {
    Alert.alert("Çıkış Yap", "Fit&Lit uygulamasından çıkış yapacaksınız", [
      {
        text: "Vazgeç",
        style: "cancel",
      },
      {
        text: "Çıkış yap",
        style: "destructive",
        onPress: () => dispatch(logoutAction({})),
      },
    ]);
  };

  const deleteAccountRequest = async () => {
    try {
      setIsDeleting(true);
      await dispatch(deleteAccountAction("")).unwrap();

      showSnackbar("Hesabınız silindi", { variant: "success" });
    } catch (err: any) {
      setIsDeleting(false);
      showSnackbar(err?.message, { variant: "error", duration: 5000 });
    }
  };

  const deleteAccountHandler = () => {
    Alert.alert(
      "Hesabı Sil",
      "Hesabınızı silmek istediğinize emin misiniz? Bu işlem geri döndürülemez.",
      [
        {
          text: "İptal",
          style: "cancel",
        },
        {
          text: "Sil",
          style: "destructive",
          onPress: deleteAccountRequest,
        },
      ],
    );
  };

  const openHelpAndSupport = async () => {
    const url = `mailto:${SUPPORT_MAIL}`;

    if (await Linking.canOpenURL(url)) {
      Linking.openURL(url);
    }
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <View
        style={{
          gap: spacing.huge,
        }}
      >
        <View
          style={{
            alignItems: "center",
            gap: spacing.medium,
          }}
        >
          <Avatar size="large" />
          <Text
            style={{ fontSize: 24 }}
          >{`${profile.firstName} ${profile.lastName}`}</Text>
        </View>

        {/* list */}
        <View style={{ gap: spacing.medium }}>
          {/* My Account */}
          <MenuItem
            title="Hesabım"
            subtitle="Kişisel bilgilerinizi güncelleyin"
            onPress={() => navigation.navigate("MyAccount")}
            icon={<Ionicons name="person-outline" size={24} color="black" />}
          />

          <Divider />

          {/* Change Password */}
          <MenuItem
            title="Şifre Değiştir"
            subtitle="Giriş şifrenizi yenileyin"
            onPress={() => navigation.navigate("ChangePassword")}
            icon={<Ionicons name="key-outline" size={24} color="black" />}
          />

          <Divider />

          {/* Help & Support */}
          <MenuItem
            title="Yardım ve Destek"
            subtitle="Destek için bizimle iletişime geçin"
            onPress={openHelpAndSupport}
            icon={
              <Ionicons name="help-circle-outline" size={24} color="black" />
            }
          />

          <Divider />

          {/* Terms & Conditions */}
          <MenuItem
            title="Şartlar ve Koşullar"
            subtitle="Şart ve koşullarımıza göz atın"
            onPress={() => navigation.navigate("TermsAndConditions")}
            icon={<Ionicons name="document-outline" size={24} color="black" />}
          />

          <Divider />

          {/* Privacy Policy */}
          <MenuItem
            title="Gizlilik Politikası"
            subtitle="Gizlilik politikamıza göz atın"
            onPress={() => navigation.navigate("PrivacyPolicy")}
            icon={
              <Ionicons name="document-text-outline" size={24} color="black" />
            }
          />

          <Divider />

          {/* Delete Account */}
          <MenuItem
            title="Hesabı Sil"
            subtitle={
              isDeleting
                ? "Hesabınız siliniyor..."
                : "Kayıt ve verilerinizi silin"
            }
            disabled={isDeleting}
            onPress={deleteAccountHandler}
            icon={<Ionicons name="trash-outline" size={24} color="black" />}
          />

          <Divider />

          {/* Sign Out */}
          <MenuItem
            title="Çıkış Yap"
            subtitle="Uygulamadan çıkış yapın"
            onPress={logoutHandler}
            icon={<Ionicons name="log-out-outline" size={24} color="black" />}
          />

          <Divider />
        </View>

        <View>
          <Text style={{ color: "gray", textAlign: "center" }}>
            FitnLit v1.0.0
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default PreferencesModal;
