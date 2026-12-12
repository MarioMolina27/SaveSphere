import { Card, Text, Title } from "@tremor/react";
import { useI18n } from "../../i18n/I18nProvider";
import type { WishlistPriceInfo } from "../../services/prices";
import type { CurrencyCode } from "../../utils/currency";
import { stagger } from "../../utils/motion";
import { evaluateTarget, WishlistItem } from "../../utils/wishlist";
import { TargetPriceInput } from "./TargetPriceInput";
import { TargetStatus } from "./TargetStatus";

const PLACEHOLDER_IMG = "/placeholder_img.webp";

interface Props {
	items: WishlistItem[];
	prices?: Record<string, WishlistPriceInfo>;
	isLoading: boolean;
	isError: boolean;
	currency: CurrencyCode;
	onOpen: (item: WishlistItem) => void;
	onRemove: (id: string) => void;
	onTargetChange: (id: string, value: number | null) => void;
}

export function WishlistPanel({
	items,
	prices,
	isLoading,
	isError,
	currency,
	onOpen,
	onRemove,
	onTargetChange,
}: Props) {
	const { t, formatMoney } = useI18n();

	const rows = items
		.map((item) => {
			const info = prices?.[item.id];
			return { item, info, evaluation: evaluateTarget(item, info?.amount, currency) };
		})
		// Primero los que han alcanzado el objetivo, luego los más recientes
		.sort((a, b) => {
			const ra = a.evaluation.status === "reached" ? 0 : 1;
			const rb = b.evaluation.status === "reached" ? 0 : 1;
			return ra - rb || b.item.addedAt - a.item.addedAt;
		});

	return (
		<>
			<Title className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 sm:mt-5 mb-5 sm:mb-9 title">
				{t("wishlist.title")}
			</Title>

			<Card className="p-4 sm:p-6 rounded-xl shadow-sm">
				<h3 className="text-tremor-title text-tremor-content-strong font-bold">
					{t("wishlist.subtitle")}
				</h3>
				<Text className="text-xs mt-1">{t("wishlist.hint")}</Text>

				{items.length === 0 ? (
					<div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center">
						<p className="text-base font-semibold text-slate-800">{t("wishlist.empty")}</p>
						<p className="mt-1 text-sm text-slate-500">{t("wishlist.emptyHint")}</p>
					</div>
				) : (
					<>
						{isLoading && (
							<p className="mt-4 text-xs text-slate-500">{t("wishlist.loading")}</p>
						)}
						{isError && (
							<p className="mt-4 text-xs text-red-600">{t("wishlist.loadError")}</p>
						)}

						<ul className="mt-4 space-y-3">
							{rows.map(({ item, info, evaluation }, index) => {
								const reached = evaluation.status === "reached";
								return (
									<li
										key={item.id}
										style={stagger(index)}
										className={`animate-fade-up rounded-xl border p-3 sm:p-4 transition-shadow hover:shadow-md ${
											reached
												? "border-emerald-300 bg-emerald-50/70"
												: "border-slate-200 bg-white"
										}`}
									>
										<div className="flex items-start gap-3">
											<button
												type="button"
												onClick={() => onOpen(item)}
												aria-label={`${t("wishlist.open")}: ${item.title}`}
												className="shrink-0 cursor-pointer"
											>
												<img
													src={item.imageUrl || PLACEHOLDER_IMG}
													alt=""
													loading="lazy"
													onError={(e) => {
														if (!e.currentTarget.src.endsWith(PLACEHOLDER_IMG)) {
															e.currentTarget.src = PLACEHOLDER_IMG;
														}
													}}
													className="h-14 w-14 sm:h-16 sm:w-16 rounded-lg object-cover bg-slate-100"
												/>
											</button>

											<div className="min-w-0 flex-1">
												<button
													type="button"
													onClick={() => onOpen(item)}
													className="text-left text-sm sm:text-base font-semibold text-slate-900 hover:text-indigo-700 line-clamp-2 break-words cursor-pointer"
												>
													{item.title}
												</button>

												{typeof info?.amount === "number" ? (
													<div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
														<span className="text-lg font-bold tabular-nums text-slate-900">
															{formatMoney(info.amount, currency)}
														</span>
														{info.shop && (
															<span className="text-xs text-slate-500">
																{t("wishlist.at", { shop: info.shop })}
															</span>
														)}
													</div>
												) : (
													!isLoading && (
														<p className="mt-1 text-sm text-slate-500">
															{t("wishlist.unavailable")}
														</p>
													)
												)}

												{typeof info?.lowAmount === "number" && (
													<p className="text-xs text-slate-500">
														{t("wishlist.lowest", {
															value: formatMoney(info.lowAmount, currency),
														})}
													</p>
												)}
											</div>

											<button
												type="button"
												onClick={() => onRemove(item.id)}
												aria-label={`${t("wishlist.remove")}: ${item.title}`}
												title={t("wishlist.remove")}
												className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 cursor-pointer"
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
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div>

										<div className="mt-3 flex flex-col gap-2 border-t border-slate-200/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
											<TargetStatus
												evaluation={evaluation}
												targetPrice={item.targetPrice}
												targetCurrency={item.targetCurrency}
												bestAmount={info?.amount}
												currency={currency}
											/>
											<TargetPriceInput
												id={`wl-target-${item.id}`}
												value={item.targetPrice}
												currency={currency}
												disabledValue={evaluation.status === "other-currency"}
												onChange={(value) => onTargetChange(item.id, value)}
											/>
										</div>
									</li>
								);
							})}
						</ul>
					</>
				)}
			</Card>
		</>
	);
}
