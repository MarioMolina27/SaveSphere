import "./App.css";
import { GameStadistics } from "./components/GameStadistics/GameStadistics";
import { SearchBar } from "./components/SearchBar/SearchBar";
import { PriceChart } from "./components/PriceChart/PriceChart";
import { PriceHistoryChart } from "./components/PriceHistoryChart/PriceHistoryChart";
import { Bundles } from "./components/Bundles/Bundles";
import { Footer } from "./components/Footer/Footer";
import { WishlistPanel } from "./components/Wishlist/WishlistPanel";
import { GameWishlistControls } from "./components/Wishlist/GameWishlistControls";
import { Toaster, toast } from "sonner";

import { useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "./hooks/useGame";
import { useWishlist } from "./hooks/useWishlist";
import { useWishlistPrices } from "./hooks/useWishlistPrices";
import { evaluateTarget, WishlistItem } from "./utils/wishlist";
import { fetchPriceHistory } from "./services/prices";
import type { BundleItem, BundlesData, PriceHistoryData } from "./types";
import { CurrencyCode, getSavedCurrency, saveCurrency } from "./utils/currency";
import { getRecentGames, RecentGameItem, saveRecentGame } from "./utils/recentGames";
import { useI18n } from "./i18n/I18nProvider";
import { prefersReducedMotion, stagger } from "./utils/motion";

interface GameReviewItem {
	score?: number;
	source?: string;
	count?: number;
	url?: string;
}

interface GameInfoPayload {
	id?: string;
	title?: string;
	slug?: string;
	appid?: number | null;
	achievements?: boolean;
	tradingCards?: boolean;
	assets?: {
		boxart?: string;
		banner300?: string;
	};
	reviews?: GameReviewItem[];
	stats?: {
		rank?: number;
		waitlisted?: number;
		collected?: number;
	};
	players?: {
		recent?: number;
		day?: number;
		week?: number;
		peak?: number;
	};
	urls?: {
		game?: string;
	};
}

function EmptyStateIllustration() {
	const { t } = useI18n();

	return (
		<svg
			viewBox="0 0 220 120"
			className="mx-auto mb-4 h-28 w-52 animate-float"
			role="img"
			aria-label={t("empty.illustrationAria")}
		>
			<defs>
				<linearGradient id="ssOrbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stopColor="#6366f1" />
					<stop offset="100%" stopColor="#3b82f6" />
				</linearGradient>
				<linearGradient id="ssBadgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
					<stop offset="0%" stopColor="#eef2ff" />
					<stop offset="100%" stopColor="#e0e7ff" />
				</linearGradient>
			</defs>

			{/* Halos suaves de fondo */}
			<circle cx="110" cy="60" r="46" fill="#eef2ff" />
			<circle cx="110" cy="60" r="32" fill="#e0e7ff" opacity="0.7" />

			{/* Tarjetas flotantes de oferta y tendencia */}
			<rect
				x="28"
				y="26"
				width="46"
				height="28"
				rx="8"
				fill="#ffffff"
				stroke="#c7d2fe"
				strokeWidth="1.5"
			/>
			<path
				d="M36 44L45 36L51 41L62 32"
				fill="none"
				stroke="#4f46e5"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>

			<rect
				x="146"
				y="64"
				width="48"
				height="28"
				rx="8"
				fill="#ffffff"
				stroke="#cbd5e1"
				strokeWidth="1.5"
			/>
			<rect x="155" y="73" width="20" height="4" rx="2" fill="#577399" />
			<rect x="155" y="80" width="30" height="4" rx="2" fill="#94a3b8" />

			{/* Esfera central de SaveSphere */}
			<circle cx="110" cy="60" r="24" fill="url(#ssOrbGrad)" />
			<ellipse
				cx="110"
				cy="60"
				rx="11"
				ry="23"
				fill="none"
				stroke="#ffffff"
				strokeWidth="1.6"
				opacity="0.85"
			/>
			<line
				x1="87"
				y1="60"
				x2="133"
				y2="60"
				stroke="#ffffff"
				strokeWidth="1.6"
				opacity="0.85"
			/>
			<path
				d="M92 48C97 51 103 52 110 52C117 52 123 51 128 48"
				fill="none"
				stroke="#ffffff"
				strokeWidth="1.5"
				opacity="0.75"
			/>
			<path
				d="M92 72C97 69 103 68 110 68C117 68 123 69 128 72"
				fill="none"
				stroke="#ffffff"
				strokeWidth="1.5"
				opacity="0.75"
			/>

			{/* Pequeño acento de etiqueta de descuento */}
			<rect x="148" y="22" width="34" height="18" rx="9" fill="url(#ssBadgeGrad)" stroke="#a5b4fc" />
			<text
				x="165"
				y="34"
				textAnchor="middle"
				fontSize="9.5"
				fontWeight="700"
				fill="#4338ca"
			>
				-75%
			</text>
		</svg>
	);
}

function LoadingSkeleton() {
	const { t } = useI18n();

	return (
		<div className="mt-8 space-y-12 animate-pulse" aria-label={t("app.loadingAria")}>
			<div className="h-12 w-full max-w-72 rounded-lg bg-slate-200" />
			<div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
				<div className="space-y-4">
					<div className="h-64 w-full rounded-xl bg-slate-200" />
					<div className="h-7 w-48 rounded-md bg-slate-200" />
				</div>
				<div className="space-y-6">
					<div className="h-40 w-full rounded-xl bg-slate-200" />
					<div className="h-40 w-full rounded-xl bg-slate-200" />
				</div>
			</div>
			<div className="h-72 w-full rounded-xl bg-slate-200" />
		</div>
	);
}

function normalizeBundles(rawBundles: unknown): BundlesData | BundleItem[] | undefined {
	if (!rawBundles) return undefined;

	const sourceList = Array.isArray(rawBundles)
		? rawBundles
		: typeof rawBundles === "object" &&
			  "bundles" in rawBundles &&
			  Array.isArray((rawBundles as { bundles?: unknown }).bundles)
			? (rawBundles as { bundles: unknown[] }).bundles
			: null;

	if (!sourceList) return rawBundles as BundlesData | BundleItem[];

	const normalizedItems: BundleItem[] = sourceList.map((entry, idx) => {
		if (entry && typeof entry === "object") {
			const item = entry as Record<string, unknown>;
			const id =
				typeof item.id === "string" && item.id.trim()
					? item.id
					: typeof item.bundle === "string" && item.bundle.trim()
						? item.bundle
						: typeof item.title === "string" && item.title.trim()
							? `${item.title}-${idx}`
							: `bundle-${idx}`;

			return {
				...(item as unknown as BundleItem),
				id,
			};
		}
		return { id: `bundle-${idx}` };
	});

	if (Array.isArray(rawBundles)) {
		return normalizedItems;
	}

	return {
		...(rawBundles as Record<string, unknown>),
		bundles: normalizedItems,
	} as BundlesData;
}

function App() {
	const { t, formatNumber } = useI18n();
	const [query, setQuery] = useState("");
	const [currency, setCurrency] = useState<CurrencyCode>(() => getSavedCurrency());
	const [recentGames, setRecentGames] = useState<RecentGameItem[]>(() => getRecentGames());
	const [priceHistory, setPriceHistory] = useState<PriceHistoryData>({ points: [] });
	const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(false);
	const [showWishlist, setShowWishlist] = useState(false);
	const wishlist = useWishlist();
	const announcedRef = useRef<Set<string>>(new Set());

	useEffect(() => {
		saveCurrency(currency);
	}, [currency]);

	const { isLoading, isError, currentData, lowestData, bundlesData, gameInfoData } = useGame(
		query,
		currency
	);

	// Cargar evolución histórica de precios cuando cambia el juego o la moneda
	useEffect(() => {
		let active = true;

		if (!query) {
			setPriceHistory({ points: [] });
			return;
		}

		setIsHistoryLoading(true);
		fetchPriceHistory(query, currency)
			.then((data) => {
				if (active) setPriceHistory(data);
			})
			.finally(() => {
				if (active) setIsHistoryLoading(false);
			});

		return () => {
			active = false;
		};
	}, [query, currency]);

	// Guardar automáticamente el juego cargado cuando llega la información de ITAD
	useEffect(() => {
		const info = gameInfoData?.gameInfo;
		if (info?.id && info?.title) {
			const updated = saveRecentGame({
				id: info.id,
				title: info.title,
				imageUrl: info.assets?.boxart || info.assets?.banner300,
			});
			setRecentGames(updated);
		}
	}, [gameInfoData]);

	// Precios actuales de toda la wishlist (se consultan al abrir la app)
	const wishlistIds = useMemo(() => wishlist.items.map((item) => item.id), [wishlist.items]);
	const {
		data: wishlistPrices,
		isLoading: isWishlistLoading,
		isError: isWishlistError,
	} = useWishlistPrices(wishlistIds, currency);

	const reachedIds = useMemo(
		() =>
			wishlist.items
				.filter(
					(item) =>
						evaluateTarget(item, wishlistPrices?.[item.id]?.amount, currency).status ===
						"reached"
				)
				.map((item) => item.id),
		[wishlist.items, wishlistPrices, currency]
	);

	// Aviso (una vez por juego y sesión) cuando se alcanza un precio objetivo
	useEffect(() => {
		const fresh = reachedIds.filter((id) => !announcedRef.current.has(id));
		if (fresh.length === 0) return;
		fresh.forEach((id) => announcedRef.current.add(id));

		toast.success(
			fresh.length === 1
				? t("wishlist.toastOne")
				: t("wishlist.toastMany", { count: fresh.length }),
			{
				duration: 8000,
				action: { label: t("wishlist.toastView"), onClick: () => setShowWishlist(true) },
			}
		);
	}, [reachedIds, t]);

	const handleOpenFromWishlist = (item: WishlistItem) => {
		handleSelectGame({ id: item.id, title: item.title, imageUrl: item.imageUrl });
		window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
	};

	const handleSelectGame = (game: RecentGameItem) => {
		setShowWishlist(false);
		setQuery(game.id);
		const updated = saveRecentGame(game);
		setRecentGames(updated);
	};

	const handleCurrencyChange = (next: CurrencyCode) => {
		setCurrency(next);
	};

	const info = (gameInfoData?.gameInfo || null) as GameInfoPayload | null;

	// Mejor precio actual del juego abierto (para comparar con el objetivo)
	const currentBestAmount = useMemo(() => {
		const deals: Array<{ price?: { amount?: number } }> = currentData?.game?.[0]?.deals ?? [];
		const amounts = deals
			.map((deal) => deal?.price?.amount)
			.filter((n): n is number => typeof n === "number");
		return amounts.length ? Math.min(...amounts) : undefined;
	}, [currentData]);

	const currentWishlistItem = wishlist.items.find((item) => item.id === query);

	const handleToggleWishlist = () => {
		if (!query) return;
		if (currentWishlistItem) {
			wishlist.remove(query);
			return;
		}
		const assets = gameInfoData?.gameInfo?.assets;
		wishlist.add({
			id: query,
			title: gameInfoData?.gameInfo?.title ?? query,
			imageUrl:
				assets?.boxart ||
				assets?.banner145 ||
				assets?.banner300 ||
				assets?.banner400 ||
				assets?.banner600,
		});
	};
	const normalizedBundles = useMemo(() => normalizeBundles(bundlesData), [bundlesData]);
	const reviews = info?.reviews ?? [];

	const externalLinks = useMemo(() => {
		const links: Array<{ label: string; href: string }> = [];
		if (info?.urls?.game) {
			links.push({ label: "IsThereAnyDeal", href: info.urls.game });
		}
		if (info?.appid) {
			links.push(
				{ label: "Steam Store", href: `https://store.steampowered.com/app/${info.appid}/` },
				{ label: "SteamDB", href: `https://steamdb.info/app/${info.appid}/` },
				{ label: "ProtonDB", href: `https://www.protondb.com/app/${info.appid}` }
			);
		}
		if (info?.title) {
			const encodedTitle = encodeURIComponent(info.title);
			links.push({
				label: "PCGamingWiki",
				href: `https://www.pcgamingwiki.com/w/index.php?search=${encodedTitle}`,
			});
		}
		return links;
	}, [info]);

	return (
		<div className="relative min-h-screen overflow-x-clip bg-[#f4f5fb] text-slate-900 pb-16">
			<Toaster position="bottom-center" richColors closeButton />
			<div
				aria-hidden="true"
				className="pointer-events-none fixed inset-0 z-0"
				style={{
					backgroundImage: `
						radial-gradient(circle at 12% 10%, rgba(99, 102, 241, 0.11), transparent 42%),
						radial-gradient(circle at 88% 18%, rgba(148, 163, 184, 0.16), transparent 45%),
						radial-gradient(rgba(100, 116, 139, 0.16) 1px, transparent 1px)
					`,
					backgroundSize: "100% 100%, 100% 100%, 24px 24px",
				}}
			/>

			<div className="relative z-50">
				<SearchBar
					onSelectGame={handleSelectGame}
					currency={currency}
					onCurrencyChange={handleCurrencyChange}
					recentGames={recentGames}
					currentGameId={query}
					wishlistCount={wishlist.items.length}
					wishlistAlerts={reachedIds.length}
					wishlistOpen={showWishlist}
					onToggleWishlist={() => setShowWishlist((open) => !open)}
				/>
			</div>

			<div className="content relative z-10 w-full max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 mt-6 sm:mt-8">
				{showWishlist && (
					<div className="animate-fade-in">
					<WishlistPanel
						items={wishlist.items}
						prices={wishlistPrices}
						isLoading={isWishlistLoading}
						isError={isWishlistError}
						currency={currency}
						onOpen={handleOpenFromWishlist}
						onRemove={wishlist.remove}
						onTargetChange={(id, value) => wishlist.setTarget(id, value, currency)}
					/>
					</div>
				)}

				{!showWishlist && query && isLoading && <LoadingSkeleton />}

				{!showWishlist && query && isError && (
					<p className="text-center text-red-600 my-12">
						{t("app.loadError")}
					</p>
				)}

				{!showWishlist && !query && (
					<section className="animate-fade-up rounded-2xl border border-slate-200/90 bg-white/95 p-6 sm:p-10 text-center shadow-2xs">
						<EmptyStateIllustration />
						<h2 className="title text-lg font-bold uppercase tracking-wide">
							{t("empty.title")}
						</h2>
						<p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
							{t("empty.description")}
						</p>
					</section>
				)}

				{!showWishlist && query && !isLoading && !isError && currentData && gameInfoData && (
					<div key={query} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
						{/* Columna izquierda: contenido principal desplazado hacia la izquierda */}
						<div className="xl:col-span-8 space-y-8 sm:space-y-10 min-w-0">
							<div className="animate-fade-up">
							<GameStadistics
								currentData={currentData}
								lowestData={lowestData?.lowest ?? undefined}
								gameInfoData={gameInfoData.gameInfo}
								currency={currency}
								// En pantallas < xl la columna derecha queda al final: ahí se muestra aquí
								actions={
									<div className="xl:hidden">
										<GameWishlistControls
											idPrefix="target-main"
											item={currentWishlistItem}
											currency={currency}
											bestAmount={currentBestAmount}
											onToggle={handleToggleWishlist}
											onTargetChange={(value) =>
												wishlist.setTarget(query, value, currency)
											}
										/>
									</div>
								}
							/>
							</div>
							<div className="animate-fade-up" style={stagger(1, 90)}>
								<PriceChart currentData={currentData} currency={currency} />
							</div>
							<div className="animate-fade-up" style={stagger(2, 90)}>
							<PriceHistoryChart
								historyData={priceHistory}
								currency={currency}
								isLoading={isHistoryLoading}
							/>
							</div>
							<div className="animate-fade-up" style={stagger(3, 90)}>
								<Bundles bundles={normalizedBundles} currency={currency} />
							</div>
						</div>

						{/* Columna derecha: enlaces externos y datos de ITAD */}
						<aside
							className="animate-fade-up xl:col-span-4 space-y-6 min-w-0"
							style={stagger(1, 90)}
						>
							<div className="hidden xl:block">
								<GameWishlistControls
									idPrefix="target-side"
									className=""
									item={currentWishlistItem}
									currency={currency}
									bestAmount={currentBestAmount}
									onToggle={handleToggleWishlist}
									onTargetChange={(value) => wishlist.setTarget(query, value, currency)}
								/>
							</div>
							{externalLinks.length > 0 && (
								<section className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 sm:p-5 shadow-2xs">
									<h2 className="title text-base font-bold tracking-wide uppercase">
										{t("links.title")}
									</h2>
									<div className="mt-3.5 flex flex-col gap-2 text-sm">
										{externalLinks.map((link) => (
											<a
												key={link.label}
												href={link.href}
												target="_blank"
												rel="noopener noreferrer"
												className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 px-3.5 py-2 font-medium text-slate-700 transition-colors"
											>
												<span>{link.label}</span>
												<span>↗</span>
											</a>
										))}
									</div>
								</section>
							)}

							{reviews.length > 0 && (
								<section className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 sm:p-5 shadow-2xs">
									<h2 className="title text-base font-bold tracking-wide uppercase">
										{t("reviews.title")}
									</h2>

									<div className="mt-4 space-y-2.5 text-sm">
										{reviews.map((rev, idx) => (
											<div
												key={`${rev.source || "review"}-${idx}`}
												className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
											>
												<div className="min-w-0">
													{rev.url ? (
														<a
															href={rev.url}
															target="_blank"
															rel="noopener noreferrer"
															className="font-semibold text-slate-800 hover:text-indigo-600 underline-offset-2 hover:underline"
														>
															{rev.source || t("reviews.fallback")}
														</a>
													) : (
														<span className="font-semibold text-slate-800">
															{rev.source || t("reviews.fallback")}
														</span>
													)}
													{typeof rev.count === "number" && (
														<p className="text-xs text-slate-500">
															{t("reviews.count", { count: formatNumber(rev.count) })}
														</p>
													)}
												</div>

												<span className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 font-bold text-indigo-700 shrink-0">
													{typeof rev.score === "number" ? `${rev.score}%` : "—"}
												</span>
											</div>
										))}
									</div>
								</section>
							)}

							{(info?.players || info?.stats) && (
								<section className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 sm:p-5 shadow-2xs">
									<h2 className="title text-base font-bold tracking-wide uppercase">
										{t("players.title")}
									</h2>

									<dl className="mt-4 space-y-2.5 text-sm">
										{typeof info?.players?.recent === "number" && (
											<div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
												<dt className="text-slate-600">{t("players.recent")}</dt>
												<dd className="font-semibold text-slate-900">
													{formatNumber(info.players.recent)}
												</dd>
											</div>
										)}
										{typeof info?.players?.peak === "number" && (
											<div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
												<dt className="text-slate-600">{t("players.peak")}</dt>
												<dd className="font-semibold text-slate-900">
													{formatNumber(info.players.peak)}
												</dd>
											</div>
										)}
										{typeof info?.stats?.rank === "number" && (
											<div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
												<dt className="text-slate-600">{t("players.rank")}</dt>
												<dd className="font-semibold text-slate-900">
													#{formatNumber(info.stats.rank)}
												</dd>
											</div>
										)}
										{typeof info?.stats?.waitlisted === "number" && (
											<div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
												<dt className="text-slate-600">{t("players.waitlisted")}</dt>
												<dd className="font-semibold text-slate-900">
													{formatNumber(info.stats.waitlisted)}
												</dd>
											</div>
										)}
										{typeof info?.stats?.collected === "number" && (
											<div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
												<dt className="text-slate-600">{t("players.collected")}</dt>
												<dd className="font-semibold text-slate-900">
													{formatNumber(info.stats.collected)}
												</dd>
											</div>
										)}
									</dl>
								</section>
							)}
						</aside>
					</div>
				)}

				<Footer />
			</div>
		</div>
	);
}

export default App;