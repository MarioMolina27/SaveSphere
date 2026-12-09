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
  const rawData = response?.data as
    | GameSearchItem[]
    | { results?: GameSearchItem[] }
    | undefined;

  const rawList: GameSearchItem[] = Array.isArray(rawData)
    ? rawData
    : rawData && Array.isArray(rawData.results)
      ? rawData.results
      : [];

  if (rawList.length === 0) {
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

  if (Array.isArray(rawData)) {
    return {
      ...response,
      data: filteredResults,
    };
  }

  return response;
}