import "./App.css";
import { GameStadistics } from "./components/GameStadistics/GameStadistics";
import { SearchBar } from "./components/SearchBar/SearchBar";
import { PriceChart } from "./components/PriceChart/PriceChart";
import { Bundles } from "./components/Bundles/Bundles";

import { useEffect, useState } from "react";
import { useGame } from "./hooks/useGame";
import { CurrencyCode, getSavedCurrency, saveCurrency } from "./utils/currency";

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

			{isLoading && (
				<p className="text-center text-slate-500 my-12">Loading game prices...</p>
			)}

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