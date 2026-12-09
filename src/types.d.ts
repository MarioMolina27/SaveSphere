// ITAD v2 & App Types

export interface MoneyValue {
    amount: number;
    amountInt?: number;
    currency: string;
}

export interface NamedRef {
    id?: string | number;
    name: string;
}

export interface GameSearchItem {
    id: string;
    slug?: string;
    title: string;
    type?: string;
    mature?: boolean;
}

export interface GameSearchResponse {
    results?: GameSearchItem[];
    items?: GameSearchItem[];
    data?: GameSearchItem[];
}

export interface DealItem {
    shop: NamedRef;
    price: MoneyValue;
    regular?: MoneyValue;
    cut?: number;
    voucher?: string | null;
    storeLow?: MoneyValue;
    historyLow?: MoneyValue;
    flag?: string;
    drm?: NamedRef[];
    platforms?: NamedRef[];
    timestamp?: string | Date;
    expiry?: string | Date | null;
    url?: string;
}

export interface PriceGameEntry {
    id?: string;
    deals: DealItem[];
}

export interface CurrentData {
    game?: PriceGameEntry[];
}

export interface HistoryLowEntry {
    id?: string;
    low?: MoneyValue;
    shop?: NamedRef;
    timestamp?: string;
}

export interface LowestData {
    lowest?: HistoryLowEntry[];
    priceNew?: number;
    cut?: number;
    shop?: string;
}

export interface BundleTier {
    price: MoneyValue;
    games: GameSearchItem[];
}

export interface BundleItem {
    id: number | string;
    title?: string;
    page?: NamedRef;
    url?: string;
    isMature?: boolean;
    publish?: string | Date;
    expiry?: string | Date | null;
    counts?: {
        games?: number;
        media?: number;
    };
    tiers?: BundleTier[];
}

export interface BundlesData {
    bundles?: BundleItem[];
}

export interface GameAssets {
    boxart?: string;
    banner145?: string;
    banner300?: string;
    banner400?: string;
    banner600?: string;
}

export interface GameInfoData {
    id?: string;
    title: string;
    slug?: string;
    earlyAccess?: boolean;
    releaseDate?: string | null;
    assets?: GameAssets;
    developers?: NamedRef[];
    publishers?: NamedRef[];
    tags?: string[];
}

export interface PriceHistoryPoint {
    date: string;
    timestamp: number;
    price: number;
    cut?: number;
    shop?: string;
}

export interface PriceHistoryData {
    points: PriceHistoryPoint[];
    lowestPrice?: number;
    highestPrice?: number;
}