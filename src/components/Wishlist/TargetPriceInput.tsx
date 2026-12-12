import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import type { CurrencyCode } from "../../utils/currency";
import { parsePriceInput } from "../../utils/wishlist";

interface Props {
	id: string;
	value: number | null | undefined;
	currency: CurrencyCode;
	/** Si el objetivo se fijó en otra moneda, no se muestra el número en el input */
	disabledValue?: boolean;
	onChange: (value: number | null) => void;
}

export function TargetPriceInput({ id, value, currency, disabledValue, onChange }: Props) {
	const { t, locale } = useI18n();

	const decimalSeparator = useMemo(
		() => (1.1).toLocaleString(locale).replace(/\d/g, "") || ".",
		[locale]
	);
	const symbol = useMemo(() => {
		try {
			return (
				new Intl.NumberFormat(locale, { style: "currency", currency })
					.formatToParts(0)
					.find((p) => p.type === "currency")?.value ?? currency
			);
		} catch {
			return currency;
		}
	}, [locale, currency]);

	const toText = (v: number | null | undefined) =>
		typeof v === "number" && !disabledValue
			? String(v).replace(".", decimalSeparator)
			: "";

	const [text, setText] = useState(toText(value));

	// Sincroniza si el valor cambia desde fuera (otra pestaña, cambio de moneda...)
	useEffect(() => {
		setText(toText(value));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [value, disabledValue, decimalSeparator]);

	const committed = toText(value);
	const dirty = text.trim() !== committed;

	const commit = () => {
		if (!dirty) return;
		if (text.trim() === "") {
			onChange(null);
			return;
		}
		const parsed = parsePriceInput(text);
		if (parsed === null) {
			setText(committed); // entrada inválida: volver al valor anterior
			return;
		}
		onChange(parsed);
		setText(String(parsed).replace(".", decimalSeparator));
	};

	return (
		<div className="flex flex-wrap items-center gap-2">
			<label htmlFor={id} className="text-xs font-medium text-slate-600 shrink-0">
				{t("wishlist.targetLabel")}
			</label>

			<div className="relative w-28">
				<input
					id={id}
					type="text"
					inputMode="decimal"
					autoComplete="off"
					value={text}
					placeholder={t("wishlist.targetPlaceholder")}
					onChange={(e) => setText(e.target.value)}
					onBlur={commit}
					onKeyDown={(e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							commit();
							(e.target as HTMLInputElement).blur();
						}
					}}
					className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-3 pr-7 text-base sm:text-sm font-medium text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
				/>
				<span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-sm text-slate-500">
					{symbol}
				</span>
			</div>

			{dirty && (
				<button
					type="button"
					// onMouseDown evita que el blur del input se lleve el clic
					onMouseDown={(e) => e.preventDefault()}
					onClick={commit}
					className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
				>
					{t("wishlist.targetSave")}
				</button>
			)}

			{!dirty && typeof value === "number" && (
				<button
					type="button"
					onClick={() => onChange(null)}
					className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2 cursor-pointer"
				>
					{t("wishlist.targetClear")}
				</button>
			)}
		</div>
	);
}
