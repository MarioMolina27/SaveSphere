export type Language = "es" | "en";

export const SUPPORTED_LANGUAGES: Array<{ code: Language; label: string }> = [
	{ code: "es", label: "Español" },
	{ code: "en", label: "English" },
];

/**
 * Para añadir un idioma nuevo:
 * 1) Añádelo al tipo `Language` y a `SUPPORTED_LANGUAGES`.
 * 2) Añade su locale en `LOCALES` (abajo).
 * 3) Copia el bloque `en` y tradúcelo (TypeScript te avisará si falta alguna clave).
 *
 * Los textos con {algo} son parámetros: t("clave", { algo: valor }).
 */
const en = {
	// Marca / buscador
	"app.tagline": "Game deal aggregator, historical lows & bundles",
	"app.logoAlt": "SaveSphere logo",
	"search.sectionLabel": "Game search and navigation",
	"search.placeholder": "Search game title...",
	"search.ariaLabel": "Search game title",
	"search.button": "Search",
	"search.clear": "Clear search",
	"search.minChars": "Type at least 2 characters to search.",
	"search.searching": "Searching games...",
	"search.error": "Could not load suggestions right now.",
	"search.noResults": "No games found for “{query}”.",
	"search.currency": "Currency:",
	"search.language": "Language:",
	"search.recent": "Recent:",

	// Estado vacío / carga / error
	"app.loadingAria": "Loading game prices",
	"app.loadError": "Could not load game data. Please try another title.",
	"empty.illustrationAria": "SaveSphere deal radar illustration",
	"empty.title": "Search a game to get started",
	"empty.description":
		"Type a title in the search bar above or pick one of your recent games to explore current deals, price history, bundles, reviews, and external links.",

	// Barra lateral
	"links.title": "External Links",
	"reviews.title": "Reviews",
	"reviews.fallback": "Review",
	"reviews.count": "{count} reviews",
	"players.title": "Players & Community",
	"players.recent": "Recent players",
	"players.peak": "Peak players",
	"players.rank": "ITAD rank",
	"players.waitlisted": "Waitlisted",
	"players.collected": "Collected",

	// Estadísticas del juego
	"stats.title": "GAME STATISTICS",
	"stats.name": "Name",
	"stats.coverAlt": "Game cover",
	"stats.currentBest": "Current best price",
	"stats.lowest": "Lowest price",
	"stats.dev": "Dev: {value}",
	"stats.pub": "Pub: {value}",
	"stats.released": "Released: {value}",
	"stats.earlyAccess": "Early Access",
	"stats.drm": "DRM: {value}",
	"stats.code": "Code: {value}",
	"stats.promoCode": "Promo code:",
	"stats.promoExtra": "({value} extra)",
	"stats.restrictions": "Restrictions:",
	"stats.storeOne": "{count} store",
	"stats.storeMany": "{count} stores",
	"stats.atOrBelowLow": "At or below historical low",
	"stats.aboveLow": "{amount} above historical low",
	"stats.percentOff": "{pct}% off",
	"stats.regularPrice": "Regular price",
	"stats.ends": "Ends {date}",
	"stats.goToStore": "Go to store →",
	"stats.historicalDiscount": "{pct}% historical discount",
	"stats.noDiscount": "No discount recorded",
	"stats.recorded": "Recorded {date}",
	"stats.noShop": "none",

	// Precios
	"prices.title": "PRICES",
	"prices.subtitle": "Data of all stores",
	"prices.hint": "Click any store row to open the offer in a new tab",
	"prices.platform": "Platform",
	"prices.drm": "DRM",
	"prices.allPlatforms": "All",
	"prices.allDrm": "All",
	"prices.reset": "Reset",
	"prices.resetFilters": "Reset filters",
	"prices.showing": "Showing {shown} of {total} stores",
	"prices.stores": "{count} stores",
	"prices.colShop": "Shop, DRM & Details",
	"prices.colPrices": "Prices",
	"prices.sort": "Sort:",
	"prices.sortPrice": "Lowest price",
	"prices.sortDiscount": "Biggest discount",
	"prices.noMatch": "No store prices match the selected filters.",
	"prices.best": "Best",
	"prices.code": "Code: {value}",
	"prices.ends": "Ends {date}",
	"prices.low": "Low: {value}",
	"prices.lowBadge": "Low",
	"prices.atBelowLow": "At/Below Low",

	// Histórico
	"history.title": "PRICE HISTORY",
	"history.subtitle": "Price evolution over time",
	"history.hint": "Historical lowest daily price points across stores (tap or hover for store details)",
	"history.min": "Min: {value}",
	"history.max": "Max: {value}",
	"history.loading": "Loading price history...",
	"history.empty": "No historical price timeline available for this game yet.",
	"history.price": "Price",
	"history.store": "Store:",

	// Bundles
	"bundles.title": "BUNDLES",
	"bundles.subtitle": "Active & recent bundles",
	"bundles.hint": "Pack listings, stores, tiers, and expiration details",
	"bundles.empty": "No bundles available at the moment.",
	"bundles.emptyHint": "Check back later or try another game title.",
	"bundle.gameOne": "{count} game",
	"bundle.gameMany": "{count} games",
	"bundle.expires": "Expires: {date}",
	"bundle.tier": "Tier {n}: {price}",
	"bundle.view": "View bundle ↗",

	// Pie
	"footer.prefix": "All pricing, historical lows, and bundle data are retrieved from",
} as const;

export type TranslationKey = keyof typeof en;
type Dictionary = Record<TranslationKey, string>;

const es: Dictionary = {
	"app.tagline": "Agregador de ofertas de juegos, mínimos históricos y packs",
	"app.logoAlt": "Logotipo de SaveSphere",
	"search.sectionLabel": "Búsqueda de juegos y navegación",
	"search.placeholder": "Buscar un juego...",
	"search.ariaLabel": "Buscar el título de un juego",
	"search.button": "Buscar",
	"search.clear": "Borrar búsqueda",
	"search.minChars": "Escribe al menos 2 caracteres para buscar.",
	"search.searching": "Buscando juegos...",
	"search.error": "No se han podido cargar las sugerencias ahora mismo.",
	"search.noResults": "No se han encontrado juegos para “{query}”.",
	"search.currency": "Moneda:",
	"search.language": "Idioma:",
	"search.recent": "Recientes:",

	"app.loadingAria": "Cargando precios del juego",
	"app.loadError": "No se han podido cargar los datos del juego. Prueba con otro título.",
	"empty.illustrationAria": "Ilustración del radar de ofertas de SaveSphere",
	"empty.title": "Busca un juego para empezar",
	"empty.description":
		"Escribe un título en la barra de búsqueda o elige uno de tus juegos recientes para ver ofertas actuales, historial de precios, packs, reseñas y enlaces externos.",

	"links.title": "Enlaces externos",
	"reviews.title": "Reseñas",
	"reviews.fallback": "Reseña",
	"reviews.count": "{count} reseñas",
	"players.title": "Jugadores y comunidad",
	"players.recent": "Jugadores recientes",
	"players.peak": "Pico de jugadores",
	"players.rank": "Ranking de ITAD",
	"players.waitlisted": "En lista de deseos",
	"players.collected": "En colecciones",

	"stats.title": "ESTADÍSTICAS DEL JUEGO",
	"stats.name": "Nombre",
	"stats.coverAlt": "Portada del juego",
	"stats.currentBest": "Mejor precio actual",
	"stats.lowest": "Precio más bajo",
	"stats.dev": "Desarrollador: {value}",
	"stats.pub": "Distribuidor: {value}",
	"stats.released": "Lanzamiento: {value}",
	"stats.earlyAccess": "Acceso anticipado",
	"stats.drm": "DRM: {value}",
	"stats.code": "Código: {value}",
	"stats.promoCode": "Código promocional:",
	"stats.promoExtra": "({value} extra)",
	"stats.restrictions": "Restricciones:",
	"stats.storeOne": "{count} tienda",
	"stats.storeMany": "{count} tiendas",
	"stats.atOrBelowLow": "En o por debajo del mínimo histórico",
	"stats.aboveLow": "{amount} por encima del mínimo histórico",
	"stats.percentOff": "{pct}% de descuento",
	"stats.regularPrice": "Precio normal",
	"stats.ends": "Termina el {date}",
	"stats.goToStore": "Ir a la tienda →",
	"stats.historicalDiscount": "{pct}% de descuento histórico",
	"stats.noDiscount": "Sin descuento registrado",
	"stats.recorded": "Registrado el {date}",
	"stats.noShop": "ninguna",

	"prices.title": "PRECIOS",
	"prices.subtitle": "Datos de todas las tiendas",
	"prices.hint": "Pulsa en una tienda para abrir la oferta en una pestaña nueva",
	"prices.platform": "Plataforma",
	"prices.drm": "DRM",
	"prices.allPlatforms": "Todas",
	"prices.allDrm": "Todos",
	"prices.reset": "Restablecer",
	"prices.resetFilters": "Restablecer filtros",
	"prices.showing": "Mostrando {shown} de {total} tiendas",
	"prices.stores": "{count} tiendas",
	"prices.colShop": "Tienda, DRM y detalles",
	"prices.colPrices": "Precios",
	"prices.sort": "Ordenar:",
	"prices.sortPrice": "Precio más bajo",
	"prices.sortDiscount": "Mayor descuento",
	"prices.noMatch": "Ninguna tienda coincide con los filtros seleccionados.",
	"prices.best": "Mejor",
	"prices.code": "Código: {value}",
	"prices.ends": "Termina el {date}",
	"prices.low": "Mín.: {value}",
	"prices.lowBadge": "Mín.",
	"prices.atBelowLow": "En/bajo mínimo",

	"history.title": "HISTORIAL DE PRECIOS",
	"history.subtitle": "Evolución del precio en el tiempo",
	"history.hint": "Precios diarios más bajos entre tiendas (toca o pasa el ratón para ver la tienda)",
	"history.min": "Mín.: {value}",
	"history.max": "Máx.: {value}",
	"history.loading": "Cargando historial de precios...",
	"history.empty": "Todavía no hay historial de precios para este juego.",
	"history.price": "Precio",
	"history.store": "Tienda:",

	"bundles.title": "PACKS",
	"bundles.subtitle": "Packs activos y recientes",
	"bundles.hint": "Listado de packs, tiendas, niveles y fecha de caducidad",
	"bundles.empty": "No hay packs disponibles por ahora.",
	"bundles.emptyHint": "Vuelve más tarde o prueba con otro juego.",
	"bundle.gameOne": "{count} juego",
	"bundle.gameMany": "{count} juegos",
	"bundle.expires": "Caduca: {date}",
	"bundle.tier": "Nivel {n}: {price}",
	"bundle.view": "Ver pack ↗",

	"footer.prefix": "Todos los precios, mínimos históricos y datos de packs proceden de",
};

export const LOCALES: Record<Language, string> = {
	es: "es-ES",
	en: "en-US",
};

export const DICTIONARIES: Record<Language, Dictionary> = { en, es };
