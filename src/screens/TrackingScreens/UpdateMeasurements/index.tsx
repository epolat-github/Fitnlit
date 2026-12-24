import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import Button from "../../../components/Button";
import TextInput from "../../../components/TextInput";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useAppDispatch } from "../../../hooks/useAppDispatch";
import { addNewTrackingEntryAction } from "../../../slices/trackingsSlice";
import { spacing } from "../../../theme";
import {
  MEASUREMENT_TYPES,
  NewEntryTracking,
} from "../../../types/trackings.type";
import { parseMeasurement } from "../../../utils/tracking";

type MeasurementType = "weight" | "chest" | "waist" | "hips" | "arm" | "thigh";

const MEASUREMENTS: {
  name: MeasurementType;
  type: MEASUREMENT_TYPES;
  label: string;
}[] = [
  { name: "weight", type: MEASUREMENT_TYPES.WEIGHT, label: "Kilo (kg)" },
  { name: "chest", type: MEASUREMENT_TYPES.CHEST, label: "Göğüs (cm)" },
  { name: "waist", type: MEASUREMENT_TYPES.WAIST, label: "Bel (cm)" },
  { name: "hips", type: MEASUREMENT_TYPES.HIPS, label: "Kalça (cm)" },
  { name: "arm", type: MEASUREMENT_TYPES.ARM, label: "Kol (cm)" },
  { name: "thigh", type: MEASUREMENT_TYPES.TIGHT, label: "Baldır (cm)" },
];

const PHOTOS = [
  { name: "front", type: MEASUREMENT_TYPES.FRONT, label: "Önden" },
  { name: "side", type: MEASUREMENT_TYPES.SIDE, label: "Yandan" },
  { name: "back", type: MEASUREMENT_TYPES.BACK, label: "Arkadan" },
] as const;

const isValidMeasurement = (value: string) =>
  (parseMeasurement(value) ?? 0) > 0;

const UpdateMeasurements = () => {
  const { showSnackbar } = useSnackbarContext();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const [values, setValues] = useState<
    Partial<Record<MeasurementType, string>>
  >({});

  const [images, setImages] = useState<
    Record<"front" | "side" | "back", ImagePicker.ImagePickerAsset | undefined>
  >({ front: undefined, side: undefined, back: undefined });

  const [isLoading, setIsLoading] = useState(false);

  const changeValue = (name: MeasurementType, value: string) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  const filledValues = Object.values(values).filter((value) => value.trim());
  const hasPhoto = Object.values(images).some(Boolean);

  const canSave =
    (filledValues.length > 0 || hasPhoto) &&
    filledValues.every(isValidMeasurement);

  const pickPhoto = async (type: "front" | "side" | "back") => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      aspect: [4, 3],
      quality: 0.5,
      allowsMultipleSelection: false,
      base64: true,
    });

    if (!result.canceled) {
      setImages((prev) => {
        const newPrev = { ...prev };
        newPrev[type] = result.assets[0];
        return newPrev;
      });
    }
  };

  const addNewTrackingEntryHandler = async () => {
    try {
      setIsLoading(true);

      const trackings: NewEntryTracking[] = [];

      for (const { name, type } of MEASUREMENTS) {
        const value = parseMeasurement(values[name]?.trim());

        // the API expects a dot as the decimal separator
        if (value) trackings.push({ type, value: String(value) });
      }

      for (const { name, type } of PHOTOS) {
        const base64 = images[name]?.base64;

        if (base64) trackings.push({ type, value: base64 });
      }

      await dispatch(
        addNewTrackingEntryAction({
          trackings,
        }),
      ).unwrap();

      showSnackbar("Ölçüleriniz başarıyla eklendi", {
        variant: "success",
      });

      navigation.goBack();

      setIsLoading(false);
    } catch (err: any) {
      showSnackbar(err?.message, {
        variant: "error",
      });
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="always"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={{
          paddingVertical: spacing.medium,
          paddingHorizontal: spacing.small,
          gap: spacing.large,
        }}
      >
        <View
          style={{
            gap: spacing.medium,
          }}
        >
          {MEASUREMENTS.map(({ name, label }) => {
            const value = values[name] ?? "";

            return (
              <TextInput
                key={name}
                placeholder={label}
                onChangeText={(text) => changeValue(name, text)}
                value={value}
                keyboardType="decimal-pad"
                maxLength={6}
                error={
                  value.trim() && !isValidMeasurement(value)
                    ? "Lütfen geçerli bir sayı girin"
                    : undefined
                }
              />
            );
          })}
        </View>

        <View style={{ gap: spacing.medium }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "500",
            }}
          >
            İlerleme Fotoğrafları
          </Text>

          <View
            style={{ flexDirection: "row", justifyContent: "space-around" }}
          >
            {PHOTOS.map(({ name, label }) => (
              <View
                key={name}
                style={{
                  flex: 0.3,
                  gap: spacing.small,
                }}
              >
                <Pressable
                  onPress={() => pickPhoto(name)}
                  style={{
                    height: 150,
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#E5E4E2",
                      flex: 1,
                      borderRadius: spacing.medium,
                      overflow: "hidden",
                    }}
                  >
                    {images[name] && (
                      <Image
                        source={{ uri: images[name]?.uri }}
                        style={{
                          flex: 1,
                        }}
                      />
                    )}
                  </View>
                </Pressable>
                <Text style={{ textAlign: "center" }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Button
          text="İlerlemeyi Kaydet"
          isLoading={isLoading}
          disabled={!canSave}
          onPress={addNewTrackingEntryHandler}
        />
      </View>
    </ScrollView>
  );
};

export default UpdateMeasurements;
