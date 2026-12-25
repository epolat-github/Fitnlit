import { Alert } from "react-native";

import { useSnackbarContext } from "../context/SnackbarContext";
import { useHome } from "../queries/home";
import { useCompleteWorkout } from "../queries/workoutPlan";

/** Completes the workout of a day, after asking: the API cannot take it back. */
const useFinishWorkout = () => {
  const { showSnackbar } = useSnackbarContext();
  const { data: home } = useHome();
  const { mutateAsync: completeWorkout, isPending } = useCompleteWorkout();

  const finish = async (date: string, onFinished?: () => void) => {
    try {
      await completeWorkout({
        boughtProgramId: home?.selectedBoughtProgramId ?? undefined,
        date,
        index: 0,
      });

      showSnackbar("Tebrikler! Bugünkü antrenmanı tamamladınız.", {
        variant: "success",
      });
      onFinished?.();
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  const confirmFinish = (date: string, onFinished?: () => void) => {
    Alert.alert(
      "Antrenmanı tamamladınız mı?",
      "Bugünkü antrenmanın tamamı yapıldı olarak kaydedilecek. Bu işlem geri alınamaz.",
      [
        { text: "Vazgeç", style: "cancel" },
        { text: "Tamamladım", onPress: () => finish(date, onFinished) },
      ],
    );
  };

  return { confirmFinish, isPending };
};

export default useFinishWorkout;
