import { useQueries } from "@tanstack/react-query";
import {
  fetchPrices,
  fetchLowPrice,
  fetchBundles,
  fetchGameInfo,
} from "../services/prices";
import type { CurrencyCode } from "../utils/currency";
import { getSavedCurrency } from "../utils/currency";

export const useGame = (
  query: string,
  currency: CurrencyCode = getSavedCurrency()
) => {
  const trimmedQuery = query.trim();
  const isEnabled = trimmedQuery.length > 0;

  const queries = useQueries({
    queries: [
      {
        queryKey: ["game", trimmedQuery, currency],
        queryFn: async () => {
          const result = await fetchPrices([trimmedQuery], currency);
          return {
            game: result,
          };
        },
        enabled: isEnabled,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
      {
        queryKey: ["lowest", trimmedQuery, currency],
        queryFn: async () => {
          const result = await fetchLowPrice(trimmedQuery, currency);
          return {
            lowest: result,
          };
        },
        enabled: isEnabled,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
      {
        queryKey: ["bundles", trimmedQuery],
        queryFn: async () => {
          const result = await fetchBundles(trimmedQuery);
          return {
            bundles: result,
          };
        },
        enabled: isEnabled,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
      {
        queryKey: ["gameInfo", trimmedQuery],
        queryFn: async () => {
          const result = await fetchGameInfo(trimmedQuery);
          return {
            gameInfo: result,
          };
        },
        enabled: isEnabled,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
    ],
  });

  const currentQuery = queries[0];
  const lowestQuery = queries[1];
  const bundlesQuery = queries[2];
  const gameInfoQuery = queries[3];

  const isLoading =
    currentQuery.isLoading ||
    lowestQuery.isLoading ||
    bundlesQuery.isLoading ||
    gameInfoQuery.isLoading;

  const isError =
    currentQuery.isError ||
    lowestQuery.isError ||
    bundlesQuery.isError ||
    gameInfoQuery.isError;

  return {
    currentData: currentQuery.data,
    lowestData: lowestQuery.data,
    bundlesData: bundlesQuery.data,
    gameInfoData: gameInfoQuery.data,
    isLoading,
    isError,
  };
};