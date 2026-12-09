import type { GameSearchItem, GameSearchResponse } from "../types";

export function formatingUnixDate(unixDate: number) {
  return new Date(unixDate * 1000).toLocaleDateString();
}

export const isExpired = (expiryDate: string): boolean => {
  const currentDate = new Date();
  const expirationDate = new Date(expiryDate);

  return currentDate > expirationDate;
};

export function formatingQuery(query: string) {
  return query.replace(/ /g, "").toLowerCase();
}

export function removeDuplicateResults(
  response: GameSearchResponse
): GameSearchResponse {
  const rawList = response?.data?.results ?? response?.results ?? response?.items;
  if (!Array.isArray(rawList)) {
    return response;
  }

  const uniqueIdsSet = new Set<string>();
  const filteredResults = rawList.filter((result: GameSearchItem) => {
    const key = result?.id;
    if (!key || uniqueIdsSet.has(key)) {
      return false;
    }
    uniqueIdsSet.add(key);
    return true;
  });

  if (response.data) {
    return {
      ...response,
      data: {
        ...response.data,
        results: filteredResults,
      },
    };
  }

  return {
    ...response,
    results: filteredResults,
  };
}