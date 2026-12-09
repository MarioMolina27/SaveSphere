export type CurrencyCode = "EUR" | "USD";

const STORAGE_KEY = "savesphere_currency";

export function getSavedCurrency(): CurrencyCode {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "EUR" || saved === "USD") {
            return saved;
        }
    } catch {
        // Ignorar errores de acceso a localStorage (modo privado, etc.)
    }
    return "EUR";
}

export function saveCurrency(currency: CurrencyCode): void {
    try {
        localStorage.setItem(STORAGE_KEY, currency);
    } catch {
        // Ignorar errores de acceso a localStorage
    }
}

export function getCountryForCurrency(currency: CurrencyCode): string {
    return currency === "EUR" ? "ES" : "US";
}

export function formatMoney(
    amount: number | undefined | null,
    currency: CurrencyCode = "EUR"
): string {
    if (typeof amount !== "number" || Number.isNaN(amount)) {
        return "none";
    }

    const locale = currency === "EUR" ? "es-ES" : "en-US";
    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
    }).format(amount);
}