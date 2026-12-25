import { ReactNode, useEffect } from "react";
import { View } from "react-native";

import { useSnackbarContext } from "../../context/SnackbarContext";
import { spacing } from "../../theme";
import Button from "../Button";

interface QueryFallbackProps {
  error: Error | null;
  onRetry: () => unknown;
  /** The skeleton of the screen, shown while loading. */
  loader: ReactNode;
}

/** Stands in for a screen that has no data yet: loading, or failed to load. */
const QueryFallback: React.FC<QueryFallbackProps> = ({
  error,
  onRetry,
  loader,
}) => {
  const { showSnackbar } = useSnackbarContext();

  useEffect(() => {
    if (error) showSnackbar(error.message, { variant: "error" });
  }, [error, showSnackbar]);

  if (!error) return <>{loader}</>;

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: spacing.large,
      }}
    >
      <Button text="Tekrar dene" onPress={onRetry} />
    </View>
  );
};

export default QueryFallback;
