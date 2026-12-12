import { useEffect, useRef, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import { useI18n } from "../../i18n/I18nProvider";
import { Language, SUPPORTED_LANGUAGES } from "../../i18n/translations";
import { StarIcon } from "../Wishlist/StarIcon";
import type { GameAssets, GameSearchItem } from "../../types";
import type { CurrencyCode } from "../../utils/currency";
import type { RecentGameItem } from "../../utils/recentGames";

interface SearchBarProps {
	onSelectGame: (game: RecentGameItem) => void;
	currency: CurrencyCode;
	onCurrencyChange: (currency: CurrencyCode) => void;
	recentGames: RecentGameItem[];
	currentGameId: string;
	wishlistCount: number;
	/** Juegos de la wishlist que ya han alcanzado su precio objetivo */
	wishlistAlerts: number;
	wishlistOpen: boolean;
	onToggleWishlist: () => void;
}

type SearchSuggestionItem = GameSearchItem & {
	assets?: GameAssets;
};

const ITAD_BASE_URL = "/api/itad";
const PLACEHOLDER_IMG = "/placeholder_img.webp";

// ITAD no siempre devuelve todos los tamaños: probamos todos antes de rendirnos
function getItemImage(item: SearchSuggestionItem): string | undefined {
	const a = item.assets;
	return a?.boxart || a?.banner145 || a?.banner300 || a?.banner400 || a?.banner600 || undefined;
}
const apiKey = import.meta.env.VITE_ITAD_API_KEY;

export function SearchBar({
	onSelectGame,
	currency,
	onCurrencyChange,
	recentGames,
	currentGameId,
	wishlistCount,
	wishlistAlerts,
	wishlistOpen,
	onToggleWishlist,
}: SearchBarProps) {
	const { t, language, setLanguage } = useI18n();
	const [inputValue, setInputValue] = useState("");
	const [suggestions, setSuggestions] = useState<SearchSuggestionItem[]>([]);
	const [isSearching, setIsSearching] = useState(false);
	const [searchError, setSearchError] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	// Menú desplegable (hamburguesa) con moneda, idioma y recientes en móvil/tablet
	const [menuOpen, setMenuOpen] = useState(false);

	const wishlistButton = (
		<button
			type="button"
			onClick={onToggleWishlist}
			aria-pressed={wishlistOpen}
			aria-label={t("wishlist.buttonAria", { count: wishlistCount })}
			className={`relative inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition active:scale-95 cursor-pointer ${
				wishlistOpen
					? "border-amber-300 bg-amber-50 text-amber-800"
					: "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
			}`}
		>
			<StarIcon filled={wishlistOpen || wishlistCount > 0} className="h-4 w-4 text-amber-500" />
			<span className="hidden sm:inline">{t("wishlist.button")}</span>
			{wishlistCount > 0 && (
				<span className="rounded-full bg-slate-100 px-1.5 text-xs font-bold text-slate-700">
					{wishlistCount}
				</span>
			)}
			{wishlistAlerts > 0 && (
				<span
					role="status"
					aria-label={t("wishlist.alertsAria", { count: wishlistAlerts })}
					className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] animate-badge-pulse items-center justify-center rounded-full bg-emerald-500 px-1 text-[11px] font-bold text-white ring-2 ring-white"
				>
					{wishlistAlerts}
				</span>
			)}
		</button>
	);

	const menuButton = (
		<button
			type="button"
			onClick={() => setMenuOpen((open) => !open)}
			aria-expanded={menuOpen}
			aria-controls="navbar-menu"
			aria-label={menuOpen ? t("menu.close") : t("menu.open")}
			className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition active:scale-95 cursor-pointer"
		>
			<svg
				viewBox="0 0 24 24"
				className="h-5 w-5"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				aria-hidden="true"
			>
				{menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
			</svg>
		</button>
	);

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
			imageUrl: getItemImage(item),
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
		<div className="w-full max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 sm:pt-5">
			<section
				ref={containerRef}
				aria-label={t("search.sectionLabel")}
				className="relative z-10 w-full rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs px-4 sm:px-7 pt-4 pb-4 sm:pt-8 sm:pb-6"
			>
				<div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
					{/* Marca + icono (+ botón de deseos en móvil) */}
					<div className="flex items-center justify-between gap-3 lg:justify-start">
					<div className="flex items-center gap-3 sm:gap-3.5 min-w-0 lg:shrink-0">
						<img
							src="/favicon.png"
							alt={t("app.logoAlt")}
							className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-xl object-contain bg-slate-900/5 p-1.5 ring-1 ring-slate-200"
						/>
						<div className="min-w-0">
							<h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">
								SaveSphere
							</h1>
							<p className="hidden sm:block text-xs sm:text-sm text-slate-500 mt-1 sm:mt-1.5 leading-snug">
								{t("app.tagline")}
							</p>
						</div>
					</div>
					<div className="flex shrink-0 items-center gap-2 lg:hidden">
						{wishlistButton}
						{menuButton}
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
									placeholder={t("search.placeholder")}
									aria-label={t("search.ariaLabel")}
									className="w-full rounded-xl border border-slate-200 bg-slate-50/80 min-w-0 pl-4 pr-10 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
								/>

								{inputValue.length > 0 && (
									<button
										type="button"
										onClick={handleClear}
										aria-label={t("search.clear")}
										title={t("search.clear")}
										className="absolute right-3 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition active:scale-95"
									>
										✕
									</button>
								)}
							</div>

							<button
								type="submit"
								className="shrink-0 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 sm:px-5 py-2.5 text-sm font-semibold text-white transition active:scale-95 cursor-pointer"
							>
								{t("search.button")}
							</button>
						</form>

						{showDropdown && (
							<div className="absolute left-0 right-0 z-30 mt-2 origin-top animate-scale-in rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
								{inputValue.trim().length > 0 && inputValue.trim().length < 2 && (
									<p className="px-4 py-3 text-sm text-slate-500">
										{t("search.minChars")}
									</p>
								)}

								{debouncedQuery.length >= 2 && isSearching && (
									<p className="px-4 py-3 text-sm text-slate-500">
										{t("search.searching")}
									</p>
								)}

								{debouncedQuery.length >= 2 && !isSearching && searchError && (
									<p className="px-4 py-3 text-sm text-red-600">
										{t("search.error")}
									</p>
								)}

								{debouncedQuery.length >= 2 &&
									!isSearching &&
									!searchError &&
									suggestions.length === 0 && (
										<p className="px-4 py-3 text-sm text-slate-500">
											{t("search.noResults", { query: debouncedQuery })}
										</p>
									)}

								{!isSearching && suggestions.length > 0 && (
									<ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
										{suggestions.map((item) => (
											<li key={item.id}>
												<button
													type="button"
													onClick={() => handleSelect(item)}
													className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-indigo-50/60 transition active:scale-95 cursor-pointer"
												>
													<img
														src={getItemImage(item) || PLACEHOLDER_IMG}
														alt=""
														loading="lazy"
														onError={(e) => {
															if (!e.currentTarget.src.endsWith(PLACEHOLDER_IMG)) {
																e.currentTarget.src = PLACEHOLDER_IMG;
															}
														}}
														className="h-9 w-9 rounded object-cover shrink-0 bg-slate-100"
													/>
													<span className="truncate font-medium">{item.title}</span>
												</button>
											</li>
										))}
									</ul>
								)}
							</div>
						)}
					</div>

					{/* Moneda + idioma */}
					<div
						id="navbar-menu"
						className={`${
							menuOpen ? "grid" : "hidden"
						} animate-slide-down lg:animate-none grid-cols-2 gap-3 lg:flex lg:items-center lg:gap-4 lg:shrink-0`}
					>
						<div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-2.5">
							<label htmlFor="currency-select" className="text-xs lg:text-sm font-medium text-slate-600">
								{t("search.currency")}
							</label>
							<select
								id="currency-select"
								value={currency}
								onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
								className="w-full lg:w-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
							>
								<option value="EUR">EUR (€)</option>
								<option value="USD">USD ($)</option>
							</select>
						</div>

						<div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-2.5">
							<label htmlFor="language-select" className="text-xs lg:text-sm font-medium text-slate-600">
								{t("search.language")}
							</label>
							<select
								id="language-select"
								value={language}
								onChange={(e) => setLanguage(e.target.value as Language)}
								className="w-full lg:w-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
							>
								{SUPPORTED_LANGUAGES.map((lang) => (
									<option key={lang.code} value={lang.code}>
										{lang.label}
									</option>
								))}
							</select>
						</div>
						<div className="hidden lg:block">{wishlistButton}</div>
					</div>
				</div>

				{/* Fila inferior integrada de recientes */}
				{recentGames.length > 0 && (
					<div
						className={`no-scrollbar mt-4 pt-4 border-t border-slate-100 ${
							menuOpen ? "flex" : "hidden"
						} animate-slide-down lg:animate-none lg:flex items-center gap-2 sm:gap-2.5 overflow-x-auto`}
					>
						<span className="text-xs sm:text-sm font-semibold text-slate-500 shrink-0 mr-1">
							{t("search.recent")}
						</span>
						{recentGames.map((item) => {
							const isCurrent = item.id === currentGameId;
							return (
								<button
									key={item.id}
									type="button"
									onClick={() => {
										setMenuOpen(false);
										onSelectGame(item);
									}}
									className={`shrink-0 max-w-[14rem] truncate text-xs sm:text-sm font-medium px-3 sm:px-3.5 py-1.5 rounded-full border transition active:scale-95 cursor-pointer ${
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