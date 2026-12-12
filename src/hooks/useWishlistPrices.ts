import { useQuery } from "@tanstack/react-query";
import { fetchWishlistPrices } from "../services/prices";
import type { CurrencyCode } from "../utils/currency";

export function useWishlistPrices(ids: string[], currency: CurrencyCode) {
	const key = [...ids].sort().join(",");

	return useQuery({
		queryKey: ["wishlist-prices", key, currency],
		queryFn: () => fetchWishlistPrices(ids, currency),
		enabled: ids.length > 0,
		staleTime: 1000 * 60 * 5,
		refetchOnWindowFocus: false,
	});
}
