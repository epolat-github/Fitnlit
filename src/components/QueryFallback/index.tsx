import { ReactNode, useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

import { useSnackbarContext } from "../../context/SnackbarContext";
import { spacing } from "../../theme";
import Button from "../Button";

interface QueryFallbackProps {
  error: Error | null;
  onRetry: () => unknown;
  /** Shown while loading, a spinner by default. */
  loader?: ReactNode;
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

  if (!error && loader) return <>{loader}</>;

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: spacing.large,
      }}
    >
      {error ? (
        <Button text="Tekrar dene" onPress={onRetry} />
      ) : (
        <ActivityIndicator />
      )}
    </View>
  );
};

export default QueryFallback;
