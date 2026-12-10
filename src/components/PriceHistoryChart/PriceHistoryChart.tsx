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
import type { CurrencyCode } from "../../utils/currency";
import { useI18n } from "../../i18n/I18nProvider";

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
	t: ReturnType<typeof useI18n>["t"];
	formatMoney: ReturnType<typeof useI18n>["formatMoney"];
}

function CustomPriceTooltip({
	active,
	payload,
	label,
	currency,
	t,
	formatMoney,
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
					{t("history.price")}
				</span>
				<span className="font-semibold text-slate-900 tabular-nums">
					{formatMoney(point.Price, currency)}
				</span>
			</div>
			{point.shop && (
				<p className="mt-1 text-[11px] text-slate-500">
					{t("history.store")}{" "}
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
	const { t, formatMoney, formatDate } = useI18n();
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
			const dateLabel =
				formatDate(pt.timestamp, {
					month: "short",
					day: "numeric",
					year: "2-digit",
				}) ?? pt.date;
			const prev = byDate.get(dateLabel);
			if (prev === undefined || pt.price < prev.price) {
				byDate.set(dateLabel, {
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
	}, [points, formatDate]);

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
			<Title className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-12 sm:mt-20 title mb-5 sm:mb-9">
				{t("history.title")}
			</Title>
			<Card className="p-4 sm:p-6 rounded-xl shadow-sm">
				<div className="flex flex-wrap items-center justify-between gap-4 mb-5">
					<div>
						<h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
							{t("history.subtitle")}
						</h3>
						<Text className="text-xs mt-1">
							{t("history.hint")}
						</Text>
					</div>

					{points.length > 0 && (
						<div className="flex flex-wrap items-center gap-3 text-xs">
							{typeof lowestPrice === "number" && (
								<span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-800">
									{t("history.min", { value: formatMoney(lowestPrice, currency) })}
								</span>
							)}
							{typeof highestPrice === "number" && (
								<span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
									{t("history.max", { value: formatMoney(highestPrice, currency) })}
								</span>
							)}
						</div>
					)}
				</div>

				{isLoading ? (
					<Text className="text-sm">{t("history.loading")}</Text>
				) : chartData.length > 1 ? (
					<div className="h-64 sm:h-72 w-full mt-4 -ml-2 sm:ml-0">
						<ResponsiveContainer width="100%" height="100%">
							<RechartsAreaChart
								data={chartData}
								margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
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
									minTickGap={32}
								/>
								<YAxis
									tick={{ fontSize: 11, fill: "#64748b" }}
									tickLine={false}
									axisLine={false}
									width={64}
									tickFormatter={(value) => formatMoney(Number(value), currency)}
								/>
								<Tooltip
									content={
										<CustomPriceTooltip
											currency={currency}
											t={t}
											formatMoney={formatMoney}
										/>
									}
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
						{t("history.empty")}
					</Text>
				)}
			</Card>
		</>
	);
}