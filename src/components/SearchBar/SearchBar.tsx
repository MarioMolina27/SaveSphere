import { useEffect, useRef, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import type { GameAssets, GameSearchItem } from "../../types";
import type { CurrencyCode } from "../../utils/currency";
import type { RecentGameItem } from "../../utils/recentGames";

interface SearchBarProps {
	onSelectGame: (game: RecentGameItem) => void;
	currency: CurrencyCode;
	onCurrencyChange: (currency: CurrencyCode) => void;
	recentGames: RecentGameItem[];
	currentGameId: string;
}

type SearchSuggestionItem = GameSearchItem & {
	assets?: GameAssets;
};

const ITAD_BASE_URL = "/api/itad";
const apiKey = import.meta.env.VITE_ITAD_API_KEY;

export function SearchBar({
	onSelectGame,
	currency,
	onCurrencyChange,
	recentGames,
	currentGameId,
}: SearchBarProps) {
	const [inputValue, setInputValue] = useState("");
	const [suggestions, setSuggestions] = useState<SearchSuggestionItem[]>([]);
	const [isSearching, setIsSearching] = useState(false);
	const [searchError, setSearchError] = useState(false);
	const [isOpen, setIsOpen] = useState(false);

	const containerRef = useRef<HTMLDivElement | null>(null);
	const inputRef = useRef<HTMLInputElement | null>(null);

	const debouncedQuery = useDebounce(inputValue.trim(), 300);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				containerRef.current &&
				!containerRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsOpen(false);
				inputRef.current?.blur();
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	useEffect(() => {
		if (debouncedQuery.length < 2) {
			setSuggestions([]);
			setIsSearching(false);
			setSearchError(false);
			return;
		}

		const controller = new AbortController();

		const fetchSuggestions = async () => {
			setIsSearching(true);
			setSearchError(false);
			try {
				const url = `${ITAD_BASE_URL}/games/search/v1?key=${apiKey}&title=${encodeURIComponent(
					debouncedQuery
				)}&results=6`;
				const response = await fetch(url, { signal: controller.signal });
				if (!response.ok) throw new Error("Error searching games");
				const data = await response.json();
				setSuggestions(Array.isArray(data) ? data : []);
				setIsOpen(true);
			} catch (error) {
				if ((error as Error).name !== "AbortError") {
					setSearchError(true);
					setSuggestions([]);
				}
			} finally {
				setIsSearching(false);
			}
		};

		fetchSuggestions();
		return () => controller.abort();
	}, [debouncedQuery]);

	const handleClear = () => {
		setInputValue("");
		setSuggestions([]);
		setSearchError(false);
		setIsOpen(false);
		inputRef.current?.focus();
	};

	const handleSelect = (item: SearchSuggestionItem) => {
		onSelectGame({
			id: item.id,
			title: item.title,
			imageUrl: item.assets?.boxart || item.assets?.banner300,
		});
		setInputValue(item.title);
		setSuggestions([]);
		setIsOpen(false);
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (suggestions.length > 0) {
			handleSelect(suggestions[0]);
		}
	};

	const showDropdown =
		isOpen &&
		((inputValue.trim().length > 0 && inputValue.trim().length < 2) ||
			debouncedQuery.length >= 2);

	return (
		<div className="w-full max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 pt-4 sm:pt-5">
			<section
				ref={containerRef}
				aria-label="Game search and navigation"
				className="relative z-10 w-full rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs px-5 sm:px-7 pt-7 pb-5 sm:pt-8 sm:pb-6"
			>
				<div className="mt-1 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
					{/* Marca + icono */}
					<div className="flex items-center gap-3.5 shrink-0">
						<img
							src="/favicon.png"
							alt="SaveSphere logo"
							className="h-11 w-11 rounded-xl object-contain bg-slate-900/5 p-1.5 ring-1 ring-slate-200"
						/>
						<div>
							<h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">
								SaveSphere
							</h1>
							<p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-none">
								Game deal aggregator, historical lows &amp; bundles
							</p>
						</div>
					</div>

					{/* Buscador + desplegable */}
					<div className="relative flex-1">
						<form onSubmit={handleSubmit} className="flex items-center gap-2.5">
							<div className="relative flex-1 flex items-center">
								<input
									ref={inputRef}
									type="text"
									value={inputValue}
									onFocus={() => setIsOpen(true)}
									onChange={(e) => {
										setInputValue(e.target.value);
										setIsOpen(true);
									}}
									placeholder="Search game title..."
									aria-label="Search game title"
									className="w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-4 pr-10 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
								/>

								{inputValue.length > 0 && (
									<button
										type="button"
										onClick={handleClear}
										aria-label="Clear search"
										title="Clear search"
										className="absolute right-3 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition-colors"
									>
										✕
									</button>
								)}
							</div>

							<button
								type="submit"
								className="shrink-0 rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
							>
								Search
							</button>
						</form>

						{showDropdown && (
							<div className="absolute left-0 right-0 z-30 mt-2 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
								{inputValue.trim().length > 0 && inputValue.trim().length < 2 && (
									<p className="px-4 py-3 text-sm text-slate-500">
										Type at least 2 characters to search.
									</p>
								)}

								{debouncedQuery.length >= 2 && isSearching && (
									<p className="px-4 py-3 text-sm text-slate-500">
										Searching games...
									</p>
								)}

								{debouncedQuery.length >= 2 && !isSearching && searchError && (
									<p className="px-4 py-3 text-sm text-red-600">
										Could not load suggestions right now.
									</p>
								)}

								{debouncedQuery.length >= 2 &&
									!isSearching &&
									!searchError &&
									suggestions.length === 0 && (
										<p className="px-4 py-3 text-sm text-slate-500">
											No games found for &ldquo;{debouncedQuery}&rdquo;.
										</p>
									)}

								{!isSearching && suggestions.length > 0 && (
									<ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
										{suggestions.map((item) => (
											<li key={item.id}>
												<button
													type="button"
													onClick={() => handleSelect(item)}
													className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-indigo-50/60 transition-colors cursor-pointer"
												>
													{(item.assets?.boxart || item.assets?.banner300) && (
														<img
															src={item.assets?.boxart || item.assets?.banner300}
															alt=""
															className="h-9 w-9 rounded object-cover shrink-0 bg-slate-100"
														/>
													)}
													<span className="truncate font-medium">{item.title}</span>
												</button>
											</li>
										))}
									</ul>
								)}
							</div>
						)}
					</div>

					{/* Selector de moneda */}
					<div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
						<label htmlFor="currency-select" className="text-sm font-medium text-slate-600">
							Currency:
						</label>
						<select
							id="currency-select"
							value={currency}
							onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
							className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
						>
							<option value="EUR">EUR (€)</option>
							<option value="USD">USD ($)</option>
						</select>
					</div>
				</div>

				{/* Fila inferior integrada de recientes */}
				{recentGames.length > 0 && (
					<div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2.5 overflow-x-auto pb-0.5">
						<span className="text-xs sm:text-sm font-semibold text-slate-500 shrink-0 mr-1">
							Recent:
						</span>
						{recentGames.map((item) => {
							const isCurrent = item.id === currentGameId;
							return (
								<button
									key={item.id}
									type="button"
									onClick={() => onSelectGame(item)}
									className={`shrink-0 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${
										isCurrent
											? "bg-indigo-50 border-indigo-200 text-indigo-700"
											: "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
									}`}
								>
									{item.title}
								</button>
							);
						})}
					</div>
				)}
			</section>
		</div>
	);
}