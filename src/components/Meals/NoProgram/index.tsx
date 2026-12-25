import SleepyPlate from "./SleepyPlate";
import NoProgramMessage from "../../NoProgramMessage";

/** Takes the place of the meals while the user has no active program. */
const NoProgram = () => (
  <NoProgramMessage
    illustration={<SleepyPlate />}
    title="Tabağınız şimdilik dinleniyor"
    text={
      "Aktif programınız yok.\nProgram başlayınca öğünleriniz burada olacak."
    }
  />
);

export default NoProgram;
