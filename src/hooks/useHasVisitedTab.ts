import { useState } from "react";

import useTabVisit from "./useTabVisit";

/** False while a tab was only built in the background and never opened. */
const useHasVisitedTab = () => {
  const isOpen = useTabVisit() !== undefined;
  const [hasVisited, setHasVisited] = useState(isOpen);

  if (isOpen && !hasVisited) setHasVisited(true);

  return hasVisited;
};

export default useHasVisitedTab;
