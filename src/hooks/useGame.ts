import { useQueries } from "@tanstack/react-query";
import { fetchPrices, fetchLowPrice, fetchBundles, fetchGameInfo } from "../services/prices";
import { CurrencyCode } from "../utils/currency";

export const useGame = (query: string, currency: CurrencyCode = "EUR") => {
  const queries = useQueries({
    queries: [
      {
        queryKey: ["game", query, currency],
        queryFn: async () => {
          try {
            const result = await fetchPrices([query], currency);
            return {
              game: result,
            };
          } catch (error) {
            throw error;
          }
        },
        enabled: Boolean(query),
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
      {
        queryKey: ["lowest", query, currency],
        queryFn: async () => {
          try {
            const result = await fetchLowPrice(query);
            return {
              lowest: result,
            };
          } catch (error) {
            throw error;
          }
        },
        enabled: Boolean(query),
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
      {
        queryKey: ["bundles", query],
        queryFn: async () => {
          try {
            const result = await fetchBundles(query);
            return {
              bundles: result,
            };
          } catch (error) {
            throw error;
          }
        },
        enabled: Boolean(query),
        refetchOnWindowFocus: false,
        staleTime: 1000 * 3,
      },
      {
        queryKey: ["gameInfo", query],
        queryFn: async () => {
          try {
            const result = await fetchGameInfo(query);
            return {
              gameInfo: result,
            };
          } catch (error) {
            throw error;
          }
        },
        enabled: Boolean(query),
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