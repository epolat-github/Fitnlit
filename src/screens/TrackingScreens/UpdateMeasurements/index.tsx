import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { ComponentRef, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
  useKeyboardHandler,
} from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "../../../components/Button";
import MeasurementField from "../../../components/Trackings/MeasurementField";
import PhotoField from "../../../components/Trackings/PhotoField";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useAddTrackingEntry, useTrackings } from "../../../queries/trackings";
import { spacing } from "../../../theme";
import {
  MEASUREMENT_TYPES,
  MeasurementKey,
  NewEntryTracking,
} from "../../../types/trackings.type";
import {
  getMeasurementHistory,
  parseMeasurement,
} from "../../../utils/tracking";

const FIELDS: MeasurementKey[] = [
  "WEIGHT",
  "CHEST",
  "WAIST",
  "HIPS",
  "ARM",
  "TIGHT",
];

type PhotoKey = "FRONT" | "SIDE" | "BACK";

const PHOTOS: { key: PhotoKey; label: string }[] = [
  { key: "FRONT", label: "Önden" },
  { key: "SIDE", label: "Yandan" },
  { key: "BACK", label: "Arkadan" },
];

/**
 * Room below the field in use: for the message that can open there, and to
 * reach the next field without closing the keyboard.
 */
const FIELD_ROOM = 72;
const FOOTER_PADDING = 10;
const CONTENT_PADDING = 20;

const isValidMeasurement = (value: string) =>
  (parseMeasurement(value) ?? 0) > 0;

const getButtonText = (valueCount: number, photoCount: number) => {
  if (valueCount && photoCount) {
    return `${valueCount} ölçü ve ${photoCount} fotoğrafı kaydet`;
  }
  if (valueCount) return `${valueCount} ölçüyü kaydet`;
  if (photoCount) return `${photoCount} fotoğrafı kaydet`;

  return "Kaydet";
};

const UpdateMeasurements = () => {
  const { showSnackbar } = useSnackbarContext();
  const navigation = useNavigation();
  const { bottom } = useSafeAreaInsets();

  const { data: trackings } = useTrackings();
  const { mutateAsync: addTrackingEntry, isPending: isLoading } =
    useAddTrackingEntry();

  // the saved values must not become the last ones while the form closes
  const [lastValues] = useState(
    () =>
      Object.fromEntries(
        FIELDS.map((key) => [
          key,
          getMeasurementHistory(trackings?.graphData ?? [], key).at(-1),
        ]),
      ) as Record<MeasurementKey, number | undefined>,
  );
  const [values, setValues] = useState<Partial<Record<MeasurementKey, string>>>(
    {},
  );
  const [photos, setPhotos] = useState<
    Partial<Record<PhotoKey, ImagePicker.ImagePickerAsset>>
  >({});

  const [footerHeight, setFooterHeight] = useState(0);
  // how far the button is above its place, which the page needs as room too
  const [lift, setLift] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scroll = useRef({ offset: 0, height: 0, isDragged: false });
  const photosEnd = useRef(0);
  const fieldLayouts = useRef<
    Partial<Record<MeasurementKey, { y: number; height: number }>>
  >({});
  const focusedKey = useRef<MeasurementKey>(undefined);

  const footerPadding = Math.max(bottom, FOOTER_PADDING);
  // the room under the button is for the edge of the screen, the keyboard can
  // cover it
  const coveredPadding = footerPadding - FOOTER_PADDING;

  const keyboardHeight = useSharedValue(0);

  useKeyboardHandler(
    {
      onMove: (event) => {
        "worklet";
        keyboardHeight.value = event.height;
      },
      onInteractive: (event) => {
        "worklet";
        keyboardHeight.value = event.height;
      },
      onEnd: (event) => {
        "worklet";
        keyboardHeight.value = event.height;
      },
    },
    [],
  );

  // frame by frame, KeyboardStickyView can jump to its end on iOS
  const footerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -Math.max(keyboardHeight.value - coveredPadding, 0) },
    ],
  }));

  // There at once when the keyboard opens, so that a field can be scrolled to.
  // Leaves together with the keyboard, or the page would jump back.
  const keyboardRoomStyle = useAnimatedStyle(() => ({
    height: Math.max(lift, keyboardHeight.value - coveredPadding, 0),
  }));

  useEffect(() => {
    const showing = KeyboardEvents.addListener("keyboardWillShow", (event) =>
      setLift(Math.max(event.height - coveredPadding, 0)),
    );
    const hiding = KeyboardEvents.addListener("keyboardWillHide", () =>
      setLift(0),
    );

    return () => {
      showing.remove();
      hiding.remove();
    };
  }, [coveredPadding]);

  /** Only scrolls when the field in use is not completely on the screen. */
  const keepFieldVisible = () => {
    const layout =
      focusedKey.current && fieldLayouts.current[focusedKey.current];

    if (!layout) return;

    const { offset } = scroll.current;
    const height = scroll.current.height - footerHeight - lift;
    const lowest = layout.y + layout.height + FIELD_ROOM - height;

    if (offset < lowest) {
      scrollRef.current?.scrollTo({ y: lowest });
    } else if (offset > layout.y) {
      scrollRef.current?.scrollTo({ y: layout.y });
    }
  };

  /** iOS keeps the page where it was, also when its end is above that now. */
  const returnFromBelowEnd = () => {
    const { offset, height, isDragged } = scroll.current;
    const lastOffset = Math.max(
      photosEnd.current + CONTENT_PADDING + footerHeight - height,
      0,
    );

    // it bounces back by itself when the finger leaves
    if (!isDragged && offset > lastOffset) {
      scrollRef.current?.scrollTo({ y: lastOffset });
    }
  };

  useEffect(() => {
    if (lift > 0) keepFieldVisible();
    else returnFromBelowEnd();
    // only when the keyboard opens, closes or changes its height
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lift]);

  const filledValues = Object.values(values).filter((value) => value.trim());
  const photoCount = Object.values(photos).filter(Boolean).length;

  const canSave =
    filledValues.length + photoCount > 0 &&
    filledValues.every(isValidMeasurement);

  const pickPhoto = async (key: PhotoKey) => {
    // iOS would open the keyboard again after the photos and hide the new one.
    // Waits until it is gone, opening the photos meanwhile makes it stutter.
    await KeyboardController.dismiss();

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      aspect: [4, 3],
      quality: 0.5,
      allowsMultipleSelection: false,
      base64: true,
    });

    if (!result.canceled) {
      setPhotos((prev) => ({ ...prev, [key]: result.assets[0] }));
    }
  };

  const save = async () => {
    try {
      const entries: NewEntryTracking[] = [];

      for (const key of FIELDS) {
        const value = parseMeasurement(values[key]?.trim());

        // the API expects a dot as the decimal separator
        if (value) {
          entries.push({ type: MEASUREMENT_TYPES[key], value: String(value) });
        }
      }

      for (const { key } of PHOTOS) {
        const base64 = photos[key]?.base64;

        if (base64)
          entries.push({ type: MEASUREMENT_TYPES[key], value: base64 });
      }

      await addTrackingEntry({ trackings: entries });

      showSnackbar("Ölçüleriniz başarıyla eklendi", {
        variant: "success",
      });

      navigation.goBack();
    } catch (err: any) {
      showSnackbar(err?.message, {
        variant: "error",
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: footerHeight + CONTENT_PADDING },
        ]}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          scroll.current.offset = nativeEvent.contentOffset.y;
        }}
        onScrollBeginDrag={() => {
          scroll.current.isDragged = true;
        }}
        onScrollEndDrag={() => {
          scroll.current.isDragged = false;
        }}
        onLayout={({ nativeEvent }) => {
          scroll.current.height = nativeEvent.layout.height;
        }}
        // the room for the keyboard can arrive a moment after the scrolling
        scrollToOverflowEnabled
      >
        <Text style={styles.description}>
          Boş bıraktığınız ölçüler kaydedilmez.
        </Text>

        {FIELDS.map((key) => (
          <MeasurementField
            key={key}
            measurement={key}
            text={values[key] ?? ""}
            lastValue={lastValues[key]}
            onChangeText={(text) =>
              setValues((prev) => ({ ...prev, [key]: text }))
            }
            onFocus={() => {
              focusedKey.current = key;
              keepFieldVisible();
            }}
            onLayout={({ nativeEvent }) => {
              fieldLayouts.current[key] = nativeEvent.layout;
            }}
          />
        ))}

        <Text style={styles.title}>İlerleme fotoğrafları</Text>
        <View
          style={styles.photos}
          onLayout={({ nativeEvent: { layout } }) => {
            photosEnd.current = layout.y + layout.height;
          }}
        >
          {PHOTOS.map(({ key, label }) => (
            <PhotoField
              key={key}
              label={label}
              uri={photos[key]?.uri}
              onPick={() => pickPhoto(key)}
              onRemove={() =>
                setPhotos((prev) => ({ ...prev, [key]: undefined }))
              }
            />
          ))}
        </View>

        <Animated.View style={keyboardRoomStyle} />
      </ScrollView>

      <Animated.View
        style={[styles.footer, { paddingBottom: footerPadding }, footerStyle]}
        onLayout={({ nativeEvent }) =>
          setFooterHeight(nativeEvent.layout.height)
        }
      >
        <Button
          text={getButtonText(filledValues.length, photoCount)}
          isLoading={isLoading}
          disabled={!canSave}
          onPress={save}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.small,
    paddingHorizontal: 16,
  },
  description: {
    paddingBottom: spacing.small,
    fontSize: 15,
    color: "#62606E",
  },
  title: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: "600",
  },
  photos: {
    flexDirection: "row",
    gap: spacing.medium,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: FOOTER_PADDING,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#ECEAF3",
    backgroundColor: "#fff",
  },
});

export default UpdateMeasurements;
