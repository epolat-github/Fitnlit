import SleepyKettlebell from "./SleepyKettlebell";
import NoProgramMessage from "../../NoProgramMessage";

/** Takes the place of the week while the user has no active program. */
const NoProgram = () => (
  <NoProgramMessage
    illustration={<SleepyKettlebell />}
    title="Ağırlıklar şimdilik uyuyor"
    text={"Aktif programınız yok.\nProgram başlayınca haftanız burada olacak."}
  />
);

export default NoProgram;
