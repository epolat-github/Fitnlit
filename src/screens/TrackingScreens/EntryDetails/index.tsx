import { useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import ValuesSection from "../../../components/Trackings/ValuesSection";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import useToken from "../../../hooks/useToken";
import {
  TrackingStackNavigationRouteProp,
  TrackingStackNavigationType,
} from "../../../navigation/TrackingStackNavigator";
import { getEntryDetailsByDate } from "../../../services/trackings.service";
import { spacing } from "../../../theme";
import {
  MEASUREMENT_TYPES,
  type EntryDetails as EntryDetailsType,
} from "../../../types/trackings.type";
import { toFirstLetterCapital } from "../../../utils/text";
import { formatEntryDate } from "../../../utils/tracking";

const ENTRY_DETAIL = {
  id: "052864e8-ac5a-4c28-8c51-76c42e62cdcc",
  date: "08/01/2024",
  weight: "85 kg",
  chest: "0 cm",
  waist: "0 cm",
  hips: "0 cm",
  arm: "0 cm",
  thigh: "0 cm",

  images: [
    {
      name: "front",
      image:
        "https://c8.alamy.com/comp/RHD4AD/young-girl-in-gym-sporty-lifestyle-concept-standing-in-half-squat-pose-looking-forward-breathing-concentrated-RHD4AD.jpg",
    },
    {
      name: "side",
      image: undefined,
    },
    {
      name: "back",
      image:
        "https://as1.ftcdn.net/v2/jpg/01/25/56/88/1000_F_125568811_X9twocjzcYG6poFpI4lrkRI3AqeW2w9Q.jpg",
    },
  ],
};

const EntryDetails = () => {
  const navigation =
    useNavigation<TrackingStackNavigationType<"EntryDetails">>();
  const route = useRoute<TrackingStackNavigationRouteProp<"EntryDetails">>();

  const token = useToken();
  const { showSnackbar } = useSnackbarContext();

  const { entryDate } = route.params;

  const [entryDetails, setEntryDetails] = useState<EntryDetailsType>();

  useEffect(() => {
    navigation.setOptions({
      title: formatEntryDate(entryDate),
    });
  }, [entryDate, navigation]);

  const getEntryDetailsByDateHandler = useCallback(async () => {
    try {
      if (!token) return;

      const details = await getEntryDetailsByDate(entryDate, token);

      setEntryDetails(details);
    } catch (err: any) {
      showSnackbar(err?.message, {
        variant: "error",
      });
    }
  }, [entryDate, showSnackbar, token]);

  useEffect(() => {
    getEntryDetailsByDateHandler();
  }, [getEntryDetailsByDateHandler]);

  const entryDetailImages = [
    {
      name: "Önden Poz",
      base64:
        entryDetails?.trackingMetaResponseDTOs.find(
          (item) => item.type === MEASUREMENT_TYPES.FRONT,
        )?.value || "",
    },
    {
      name: "Yandan Poz",
      base64:
        entryDetails?.trackingMetaResponseDTOs.find(
          (item) => item.type === MEASUREMENT_TYPES.SIDE,
        )?.value || "",
    },
    {
      name: "Arkadan Poz",
      base64:
        entryDetails?.trackingMetaResponseDTOs.find(
          (item) => item.type === MEASUREMENT_TYPES.BACK,
        )?.value || "",
    },
  ];

  console.log(entryDetailImages);

  if (!entryDetails) return null;

  return (
    <View
      style={{
        gap: spacing.large,
      }}
    >
      <ScrollView
        horizontal
        contentContainerStyle={{
          paddingVertical: spacing.medium,
        }}
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        decelerationRate="fast"
        snapToAlignment="center"
        snapToInterval={300}
      >
        {entryDetailImages.map((image, index) => (
          <View
            key={`image-${index}`}
            style={{
              justifyContent: "center",
              gap: spacing.small,
              width: 300,
              height: 400,
              paddingHorizontal: spacing.medium,
            }}
          >
            {!image.base64 && (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "#E5E4E2",
                  borderRadius: spacing.medium,
                }}
              >
                <Text>No image found</Text>
              </View>
            )}

            {image.base64 && (
              <Image
                source={{
                  uri: `data:image/jpeg;base64,${image.base64}`,
                }}
                contentFit="cover"
                style={{
                  flex: 1,
                  borderRadius: spacing.medium,
                }}
              />
            )}

            <Text style={{ textAlign: "center", color: "gray" }}>
              {toFirstLetterCapital(image.name)}
            </Text>
          </View>
        ))}
      </ScrollView>

      <ValuesSection values={entryDetails.trackingMetaResponseDTOs} />
    </View>
  );
};

export default EntryDetails;
