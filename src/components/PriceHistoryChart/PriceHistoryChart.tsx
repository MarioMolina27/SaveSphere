import { useMemo } from "react";
import { Card, Text, Title } from "@tremor/react";
import {
	Area,
	AreaChart as RechartsAreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import type { PriceHistoryData } from "../../types";
import { CurrencyCode, formatMoney } from "../../utils/currency";

interface Props {
	historyData?: PriceHistoryData | null;
	currency?: CurrencyCode;
	isLoading?: boolean;
}

interface HistoryChartPoint {
	date: string;
	Price: number;
	shop?: string;
}

interface RechartsTooltipPayloadItem {
	payload?: HistoryChartPoint;
	value?: number;
}

interface RechartsCustomTooltipProps {
	active?: boolean;
	payload?: RechartsTooltipPayloadItem[];
	label?: string;
	currency: CurrencyCode;
}

function CustomPriceTooltip({
	active,
	payload,
	label,
	currency,
}: RechartsCustomTooltipProps) {
	if (!active || !payload || payload.length === 0) {
		return null;
	}

	const point = payload[0]?.payload;
	if (!point) return null;

	return (
		<div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
			<p className="font-semibold text-slate-800">{label ?? point.date}</p>
			<div className="mt-1 flex items-center justify-between gap-4">
				<span className="flex items-center gap-1.5 text-slate-600">
					<span className="h-2 w-2 rounded-full bg-indigo-500" />
					Price
				</span>
				<span className="font-semibold text-slate-900 tabular-nums">
					{formatMoney(point.Price, currency)}
				</span>
			</div>
			{point.shop && (
				<p className="mt-1 text-[11px] text-slate-500">
					Store:{" "}
					<span className="font-semibold text-indigo-700">{point.shop}</span>
				</p>
			)}
		</div>
	);
}

export function PriceHistoryChart({
	historyData,
	currency = "EUR",
	isLoading = false,
}: Props) {
	const rawPoints = historyData?.points;

	const points = useMemo(() => {
		return Array.isArray(rawPoints) ? rawPoints : [];
	}, [rawPoints]);

	const chartData = useMemo<HistoryChartPoint[]>(() => {
		const byDate = new Map<string, { price: number; shop?: string }>();

		for (const pt of points) {
			if (typeof pt.price !== "number" || !Number.isFinite(pt.price)) {
				continue;
			}
			const prev = byDate.get(pt.date);
			if (prev === undefined || pt.price < prev.price) {
				byDate.set(pt.date, {
					price: pt.price,
					shop: pt.shop,
				});
			}
		}

		return Array.from(byDate.entries()).map(([date, entry]) => ({
			date,
			Price: entry.price,
			shop: entry.shop,
		}));
	}, [points]);

	const validPrices = useMemo(
		() =>
			points
				.map((p) => p.price)
				.filter(
					(price): price is number =>
						typeof price === "number" && Number.isFinite(price)
				),
		[points]
	);

	const lowestPrice = useMemo(() => {
		if (typeof historyData?.lowestPrice === "number") {
			return historyData.lowestPrice;
		}
		if (!validPrices.length) return null;
		return Math.min(...validPrices);
	}, [historyData, validPrices]);

	const highestPrice = useMemo(() => {
		if (typeof historyData?.highestPrice === "number") {
			return historyData.highestPrice;
		}
		if (!validPrices.length) return null;
		return Math.max(...validPrices);
	}, [historyData, validPrices]);

	return (
		<>
			<Title className="text-5xl font-bold mt-20 title mb-9">
				PRICE HISTORY
			</Title>
			<Card className="p-6 rounded-xl shadow-sm">
				<div className="flex flex-wrap items-center justify-between gap-4 mb-5">
					<div>
						<h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
							Price evolution over time
						</h3>
						<Text className="text-xs mt-1">
							Historical lowest daily price points across stores (hover for store details)
						</Text>
					</div>

					{points.length > 0 && (
						<div className="flex flex-wrap items-center gap-3 text-xs">
							{typeof lowestPrice === "number" && (
								<span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-800">
									Min: {formatMoney(lowestPrice, currency)}
								</span>
							)}
							{typeof highestPrice === "number" && (
								<span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
									Max: {formatMoney(highestPrice, currency)}
								</span>
							)}
						</div>
					)}
				</div>

				{isLoading ? (
					<Text className="text-sm">Loading price history...</Text>
				) : chartData.length > 1 ? (
					<div className="h-72 w-full mt-4">
						<ResponsiveContainer width="100%" height="100%">
							<RechartsAreaChart
								data={chartData}
								margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
							>
								<defs>
									<linearGradient id="saveSpherePriceFill" x1="0" y1="0" x2="0" y2="1">
										<stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
										<stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
									</linearGradient>
								</defs>
								<CartesianGrid
									strokeDasharray="3 3"
									vertical={false}
									stroke="#e2e8f0"
								/>
								<XAxis
									dataKey="date"
									tick={{ fontSize: 11, fill: "#64748b" }}
									tickLine={false}
									axisLine={{ stroke: "#e2e8f0" }}
									minTickGap={24}
								/>
								<YAxis
									tick={{ fontSize: 11, fill: "#64748b" }}
									tickLine={false}
									axisLine={false}
									width={68}
									tickFormatter={(value) => formatMoney(Number(value), currency)}
								/>
								<Tooltip
									content={<CustomPriceTooltip currency={currency} />}
								/>
								<Area
									type="linear"
									dataKey="Price"
									stroke="#6366f1"
									strokeWidth={2}
									fill="url(#saveSpherePriceFill)"
									activeDot={{ r: 4, fill: "#6366f1", stroke: "#ffffff", strokeWidth: 2 }}
								/>
							</RechartsAreaChart>
						</ResponsiveContainer>
					</div>
				) : (
					<Text className="text-sm">
						No historical price timeline available for this game yet.
					</Text>
				)}
			</Card>
		</>
	);
}