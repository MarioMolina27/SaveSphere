import "./App.css";
import { GameStadistics } from "./components/GameStadistics/GameStadistics";
import { SearchBar } from "./components/SearchBar/SearchBar";
import { PriceChart } from "./components/PriceChart/PriceChart";
import { Bundles } from "./components/Bundles/Bundles";

import { useEffect, useState } from "react";
import { useGame } from "./hooks/useGame";
import { CurrencyCode, getSavedCurrency, saveCurrency } from "./utils/currency";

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

	useEffect(() => {
		saveCurrency(currency);
	}, [currency]);

	const { isLoading, isError, currentData, lowestData, bundlesData, gameInfoData } = useGame(
		query,
		currency
	);

	const handleSearch = async (newQuery: string) => {
		setQuery(newQuery);
	};

	const handleCurrencyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
		const next = event.target.value as CurrencyCode;
		setCurrency(next);
	};

	return (
		<div className="content w-full max-w-6xl mx-auto px-6">
			<div className="flex items-center justify-end gap-2 mt-4">
				<label htmlFor="currency-select" className="text-sm font-medium">
					Currency:
				</label>
				<select
					id="currency-select"
					value={currency}
					onChange={handleCurrencyChange}
					className="border rounded-md px-2.5 py-1.5 text-sm bg-white"
				>
					<option value="EUR">EUR (€)</option>
					<option value="USD">USD ($)</option>
				</select>
			</div>

			<SearchBar onSearch={handleSearch} />

			{isLoading && <LoadingSkeleton />}

			{isError && (
				<p className="text-center text-red-600 my-12">
					Could not load game data. Please try another title.
				</p>
			)}

			{!isLoading && !isError && currentData && lowestData && bundlesData && gameInfoData && (
				<>
					<GameStadistics
						currentData={currentData}
						lowestData={lowestData.lowest}
						gameInfoData={gameInfoData.gameInfo}
						currency={currency}
					/>
					<PriceChart currentData={currentData} currency={currency} />
					<Bundles bundles={bundlesData} />
				</>
			)}
		</div>
	);
}

export default App;