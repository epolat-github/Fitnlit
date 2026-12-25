import { VideoView } from "expo-video";
import { Text, View } from "react-native";

import useExercisePlayer from "../../../hooks/useExercisePlayer";
import QueryFallback from "../../QueryFallback";
import SkeletonLoader from "../../SkeletonLoader";

export const VIDEO_HEIGHT = 250;

interface ExerciseVideoProps extends ReturnType<typeof useExercisePlayer> {
  /** False when the exercise has no video in the panel. */
  hasVideo: boolean;
}

const ExerciseVideo: React.FC<ExerciseVideoProps> = ({
  video,
  player,
  hasVideo,
}) => {
  if (!hasVideo) {
    return (
      <View
        style={{
          height: VIDEO_HEIGHT,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "gray" }}>Bu egzersizin videosu yok</Text>
      </View>
    );
  }

  if (!video.data) {
    return (
      <View style={{ height: VIDEO_HEIGHT }}>
        <QueryFallback
          error={video.error}
          onRetry={video.refetch}
          loader={<SkeletonLoader style={{ height: VIDEO_HEIGHT }} />}
        />
      </View>
    );
  }

  return (
    <VideoView
      style={{ width: "100%", alignSelf: "center", height: VIDEO_HEIGHT }}
      contentFit="contain"
      player={player}
      fullscreenOptions={{ enable: true }}
      allowsPictureInPicture
    />
  );
};

export default ExerciseVideo;
