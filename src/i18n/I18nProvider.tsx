import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import type { CurrencyCode } from "../utils/currency";
import { formatMoney as formatMoneyBase } from "../utils/currency";
import {
	DICTIONARIES,
	LOCALES,
	Language,
	SUPPORTED_LANGUAGES,
	TranslationKey,
} from "./translations";

const STORAGE_KEY = "savesphere_language";

type Params = Record<string, string | number>;

interface I18nContextValue {
	language: Language;
	locale: string;
	setLanguage: (language: Language) => void;
	t: (key: TranslationKey, params?: Params) => string;
	formatMoney: (amount: number | undefined | null, currency?: CurrencyCode) => string;
	formatNumber: (value: number | null | undefined) => string;
	formatDate: (
		value: string | number | Date | null | undefined,
		options?: Intl.DateTimeFormatOptions
	) => string | null;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function isLanguage(value: unknown): value is Language {
	return SUPPORTED_LANGUAGES.some((l) => l.code === value);
}

function detectInitialLanguage(): Language {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (isLanguage(saved)) return saved;
	} catch {
		// localStorage no disponible
	}

	const browserLangs =
		typeof navigator !== "undefined"
			? navigator.languages?.length
				? navigator.languages
				: [navigator.language]
			: [];

	for (const lang of browserLangs) {
		const short = lang?.slice(0, 2).toLowerCase();
		if (isLanguage(short)) return short;
	}
	return "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
	const [language, setLanguageState] = useState<Language>(detectInitialLanguage);

	const setLanguage = useCallback((next: Language) => {
		setLanguageState(next);
		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Ignorar errores de localStorage
		}
	}, []);

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	const value = useMemo<I18nContextValue>(() => {
		const locale = LOCALES[language];
		const dictionary = DICTIONARIES[language];

		return {
			language,
			locale,
			setLanguage,
			t: (key, params) => {
				let text: string = dictionary[key] ?? DICTIONARIES.en[key] ?? key;
				if (params) {
					for (const [name, val] of Object.entries(params)) {
						text = text.split(`{${name}}`).join(String(val));
					}
				}
				return text;
			},
			formatMoney: (amount, currency = "EUR") => {
				const result = formatMoneyBase(amount, currency, locale);
				return result;
			},
			formatNumber: (n) => {
				if (typeof n !== "number" || Number.isNaN(n)) return "—";
				return new Intl.NumberFormat(locale).format(n);
			},
			formatDate: (raw, options = { month: "short", day: "numeric", year: "numeric" }) => {
				if (raw === null || raw === undefined || raw === "") return null;
				const date = raw instanceof Date ? raw : new Date(raw);
				if (Number.isNaN(date.getTime())) return null;
				return new Intl.DateTimeFormat(locale, options).format(date);
			},
		};
	}, [language, setLanguage]);

	return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
	const ctx = useContext(I18nContext);
	if (!ctx) {
		throw new Error("useI18n must be used inside <I18nProvider>");
	}
	return ctx;
}
