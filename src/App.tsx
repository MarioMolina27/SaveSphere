import "./App.css";
import { GameStadistics } from "./components/GameStadistics/GameStadistics";
import { SearchBar } from "./components/SearchBar/SearchBar";
import { PriceChart } from "./components/PriceChart/PriceChart";
import { PriceHistoryChart } from "./components/PriceHistoryChart/PriceHistoryChart";
import { Bundles } from "./components/Bundles/Bundles";

import { useEffect, useState } from "react";
import { useGame } from "./hooks/useGame";
import { fetchPriceHistory } from "./services/prices";
import type { PriceHistoryData } from "./types";
import { CurrencyCode, getSavedCurrency, saveCurrency } from "./utils/currency";
import { getRecentGames, RecentGameItem, saveRecentGame } from "./utils/recentGames";

function LoadingSkeleton() {
	return (
		<div className="mt-8 space-y-12 animate-pulse" aria-label="Loading game prices">
			<div className="h-12 w-72 rounded-lg bg-slate-200" />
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

function App() {
	const [query, setQuery] = useState("018d937f-2ee8-7008-bda8-5bc6436d8ae3");
	const [currency, setCurrency] = useState<CurrencyCode>(() => getSavedCurrency());
	const [recentGames, setRecentGames] = useState<RecentGameItem[]>(() => getRecentGames());
	const [priceHistory, setPriceHistory] = useState<PriceHistoryData>({ points: [] });
	const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(false);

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

	const handleSelectGame = (game: RecentGameItem) => {
		setQuery(game.id);
		const updated = saveRecentGame(game);
		setRecentGames(updated);
	};

	const handleCurrencyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
		const next = event.target.value as CurrencyCode;
		setCurrency(next);
	};

	return (
		<div className="relative min-h-screen overflow-x-clip bg-[#f4f5fb] text-slate-900 pb-16">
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

			<div className="content relative z-10 w-full max-w-6xl mx-auto px-6">
				<header className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-2 border-b border-slate-200/80">
					<div>
						<h1 className="text-xl font-bold tracking-tight text-slate-900">
							SaveSphere
						</h1>
						<p className="text-xs text-slate-500">
							Game deal aggregator, historical lows & bundles
						</p>
					</div>

					<div className="flex items-center gap-2">
						<label htmlFor="currency-select" className="text-sm font-medium text-slate-700">
							Currency:
						</label>
						<select
							id="currency-select"
							value={currency}
							onChange={handleCurrencyChange}
							className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm font-medium bg-white text-slate-900 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
						>
							<option value="EUR">EUR (€)</option>
							<option value="USD">USD ($)</option>
						</select>
					</div>
				</header>

				<SearchBar onSelectGame={handleSelectGame} />

				{recentGames.length > 0 && (
					<div className="mt-3 flex flex-wrap items-center gap-2">
						<span className="text-xs font-medium text-slate-500 mr-1">
							Recent:
						</span>
						{recentGames.map((item) => {
							const isCurrent = item.id === query;
							return (
								<button
									key={item.id}
									type="button"
									onClick={() => handleSelectGame(item)}
									className={`text-xs font-medium px-3 py-1 rounded-full border transition-colors cursor-pointer ${
										isCurrent
											? "bg-indigo-50 border-indigo-300 text-indigo-700"
											: "bg-white/90 border-slate-200 text-slate-700 hover:bg-slate-100"
									}`}
								>
									{item.title}
								</button>
							);
						})}
					</div>
				)}

				{isLoading && <LoadingSkeleton />}

				{isError && (
					<p className="text-center text-red-600 my-12">
						Could not load game data. Please try another title.
					</p>
				)}

				{!isLoading && !isError && currentData && gameInfoData && (
					<>
						<GameStadistics
							currentData={currentData}
							lowestData={lowestData?.lowest}
							gameInfoData={gameInfoData.gameInfo}
							currency={currency}
						/>
						<PriceChart currentData={currentData} currency={currency} />
						<PriceHistoryChart
							historyData={priceHistory}
							currency={currency}
							isLoading={isHistoryLoading}
						/>
						<Bundles bundles={bundlesData} currency={currency} />
					</>
				)}

				<footer className="relative z-10 mt-20 border-t border-slate-200/80 pt-6 pb-4 text-xs text-slate-500">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<p>
							All data is retrieved from{" "}
							<a
								href="https://isthereanydeal.com"
								target="_blank"
								rel="noopener noreferrer"
								className="font-medium text-indigo-600 hover:text-indigo-700 underline underline-offset-4 transition-colors"
							>
								IsThereAnyDeal
							</a>
							.
						</p>
						<p className="text-slate-400">SaveSphere</p>
					</div>
				</footer>
			</div>
		</div>
	);
}

export default App;