import { useQuery } from "@tanstack/react-query";
import { fetchGameSearch } from "../services/search";
import type { GameSearchItem } from "../types";

export const useGameSearch = (query: string) => {
	const trimmedQuery = query.trim();

	const { data, isError, isLoading } = useQuery<GameSearchItem[]>({
		queryKey: ["gameSearch", trimmedQuery],
		queryFn: async () => {
			const result = await fetchGameSearch(trimmedQuery);
			return result;
		},
		enabled: trimmedQuery.length > 0,
		refetchOnWindowFocus: false,
		staleTime: 1000 * 3,
	});

	return {
		dataSearch: data,
		isErrorSearch: isError,
		isLoadingSearch: isLoading,
	};
};