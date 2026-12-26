import { useMutation } from "@tanstack/react-query";

/**
 * TODO: the payment is not connected yet. During development it only waits a
 * moment, so that the screens around it can be seen: nothing is paid and the
 * program is not added. The real one has to renew the programs, home, goals and
 * the plans of the user, like useSelectProgram does.
 */
export const usePurchaseProgram = () =>
  useMutation({
    mutationFn: async (_programId: number) => {
      // users must never see a payment that did not happen
      if (!__DEV__) throw new Error("Satın alma henüz açılmadı.");

      await new Promise((resolve) => setTimeout(resolve, 2600));
    },
  });
