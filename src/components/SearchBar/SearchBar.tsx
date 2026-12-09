import { useEffect, useRef, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import type { SearchGameItem } from "../../types";
import type { RecentGameItem } from "../../utils/recentGames";

interface SearchBarProps {
	onSelectGame: (game: RecentGameItem) => void;
}

const ITAD_BASE_URL = "/api/itad";
const apiKey = import.meta.env.VITE_ITAD_API_KEY;

export function SearchBar({ onSelectGame }: SearchBarProps) {
	const [inputValue, setInputValue] = useState("");
	const [suggestions, setSuggestions] = useState<SearchGameItem[]>([]);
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

	const handleSelect = (item: SearchGameItem) => {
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
		<div ref={containerRef} className="relative mt-6">
			<form onSubmit={handleSubmit} className="flex gap-2">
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
						className="w-full rounded-lg border border-slate-300 bg-white pl-4 pr-9 py-2.5 text-sm text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
					/>

					{inputValue.length > 0 && (
						<button
							type="button"
							onClick={handleClear}
							aria-label="Clear search"
							title="Clear search"
							className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition-colors"
						>
							✕
						</button>
					)}
				</div>

				<button
					type="submit"
					className="rounded-lg bg-slate-700 hover:bg-slate-800 px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
				>
					Search
				</button>
			</form>

			{showDropdown && (
				<div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
					{inputValue.trim().length > 0 && inputValue.trim().length < 2 && (
						<p className="px-4 py-3 text-xs text-slate-500">
							Type at least 2 characters to search.
						</p>
					)}

					{debouncedQuery.length >= 2 && isSearching && (
						<p className="px-4 py-3 text-xs text-slate-500">
							Searching games...
						</p>
					)}

					{debouncedQuery.length >= 2 && !isSearching && searchError && (
						<p className="px-4 py-3 text-xs text-red-600">
							Could not load suggestions right now.
						</p>
					)}

					{debouncedQuery.length >= 2 &&
						!isSearching &&
						!searchError &&
						suggestions.length === 0 && (
							<p className="px-4 py-3 text-xs text-slate-500">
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
												className="h-8 w-8 rounded object-cover shrink-0 bg-slate-100"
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
	);
}