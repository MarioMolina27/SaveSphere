import "./App.css";
import { GameStadistics } from "./components/GameStadistics/GameStadistics";
import { SearchBar } from "./components/SearchBar/SearchBar";
import { PriceChart } from "./components/PriceChart/PriceChart";
import { Bundles } from "./components/Bundles/Bundles";

import { useState } from "react";
import { useGame } from "./hooks/useGame";


function App() {
	const [query, setQuery] = useState('storyofsurvivor');
	const { isLoading, isError, currentData, lowestData, bundlesData, gameInfoData } = useGame(query);

	const handleSearch = async (newQuery: string) => {
		setQuery(newQuery);
	};	  

	return (
	<div className="content">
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
				/>
				<PriceChart currentData={currentData} />
				<Bundles bundles={bundlesData} />
			</>
		)}
	</div>
);
}

export default App;
