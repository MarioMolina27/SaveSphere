import type { CurrentData, LowestData, PriceGameEntry } from "../types";
import {
    CurrencyCode,
    getCountryForCurrency,
    getSavedCurrency,
} from "../utils/currency";

const apiKey = import.meta.env.VITE_ITAD_API_KEY;
const ITAD_BASE_URL = "/api/itad";

interface RawItadPriceResponse {
    id?: string;
    deals?: PriceGameEntry["deals"];
    historyLow?: {
        amount?: number;
        amountInt?: number;
        currency?: string;
        timestamp?: string;
        shop?: {
            id?: string | number;
            name?: string;
        };
    };
}

export async function fetchGamePrices(
    gameId: string,
    currency: CurrencyCode = getSavedCurrency()
): Promise<{
    currentData: CurrentData;
    lowestData: LowestData | undefined;
}> {
    const trimmedId = gameId.trim();
    if (!trimmedId) {
        return {
            currentData: { game: [] },
            lowestData: undefined,
        };
    }

    const country = getCountryForCurrency(currency);
    const params = new URLSearchParams({
        key: apiKey ?? "",
        country,
        currency,
    });

    const url = `${ITAD_BASE_URL}/games/prices/v3?${params.toString()}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([trimmedId]),
    });

    if (!response.ok) {
        throw new Error(`Error al consultar precios (${response.status})`);
    }

    const payload = (await response.json()) as RawItadPriceResponse[] | undefined;
    const firstItem = Array.isArray(payload) ? payload[0] : undefined;

    const currentData: CurrentData = firstItem
        ? {
              game: [
                  {
                      id: firstItem.id ?? trimmedId,
                      deals: Array.isArray(firstItem.deals) ? firstItem.deals : [],
                  },
              ],
          }
        : { game: [] };

    const bestDeal = [...(currentData.game?.[0]?.deals ?? [])].sort(
        (a, b) => a.price.amount - b.price.amount
    )[0];

    const rawLowAmount =
        typeof firstItem?.historyLow?.amount === "number"
            ? firstItem.historyLow.amount
            : bestDeal?.historyLow?.amount;

    const regularAmount = bestDeal?.regular?.amount;
    const computedCut =
        typeof rawLowAmount === "number" &&
        typeof regularAmount === "number" &&
        regularAmount > 0
            ? Math.round(((regularAmount - rawLowAmount) / regularAmount) * 100)
            : undefined;

    const lowestData: LowestData | undefined =
        typeof rawLowAmount === "number"
            ? {
                  priceNew: rawLowAmount,
                  cut: computedCut,
                  shop: firstItem?.historyLow?.shop?.name ?? bestDeal?.shop?.name,
                  lowest: [
                      {
                          id: trimmedId,
                          low: {
                              amount: rawLowAmount,
                              currency:
                                  (firstItem?.historyLow?.currency as CurrencyCode) ||
                                  (bestDeal?.historyLow?.currency as CurrencyCode) ||
                                  currency,
                          },
                          shop: firstItem?.historyLow?.shop?.name
                              ? { name: firstItem.historyLow.shop.name }
                              : bestDeal?.shop,
                          timestamp: firstItem?.historyLow?.timestamp,
                      },
                  ],
              }
            : undefined;

    return { currentData, lowestData };
}