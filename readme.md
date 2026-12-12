# SaveSphere

SaveSphere is a web application that allows users to compare video game prices across stores, inspect historical lows and price trends, check active bundles, and view supplementary game metadata and external links. Built with React, TypeScript, Tailwind CSS, and Tremor, it integrates data from the IsThereAnyDeal (ITAD) API.

## Key Features

- **Live Price Comparison & History:** Compare current store deals, view historical low prices, track price history over time, and browse available bundles with currency switching.
- **Game Statistics & Metadata:** Displays game artwork, developer/publisher info, release details, genre tags, store reviews, player and community stats, and external reference links (such as IsThereAnyDeal, Steam, SteamDB, ProtonDB, and PCGamingWiki).
- **Two-Column Responsive Layout:** Organizes core pricing and chart components on the main column alongside a sidebar with external links, reviews, and community metrics, while keeping an empty state view when no game query is selected.
- **Recent Games & Search:** Supports searching titles via the search bar and persists recently viewed games in `localStorage`.

## Tech Stack

- **React & TypeScript**
- **Tailwind CSS & Tremor**
- **IsThereAnyDeal (ITAD) API**
- **Browser `localStorage`** (for recent games and user preferences)

## Project Configuration

1. Create a `.env` file in the root directory of the project.
2. Add your IsThereAnyDeal API key:
   ```env
   VITE_ITAD_API_KEY=your_api_key_here
   ```
3. Save the `.env` file.

### Installation

Run the following commands to install dependencies and start the development server:

```console
npm install
npm run dev
```

## Translations (i18n)

The UI is available in Spanish and English (selector in the top bar). The language is detected from the browser on first visit and saved in `localStorage`.

- All texts live in `src/i18n/translations.ts`.
- Use them with `const { t } = useI18n()` -> `t("prices.title")` or with parameters `t("prices.showing", { shown: 3, total: 10 })`.
- To add a language: add it to `Language`, `SUPPORTED_LANGUAGES`, `LOCALES` and create its dictionary (TypeScript reports any missing key).

## Wishlist and target price

- Press "Add to wishlist" on any game page and optionally set a target price (stored in `localStorage`, key `savesphere_wishlist_v1`).
- Every time the app opens, prices of all wishlist games are checked (2 requests in total). Games at or below their target are flagged with a badge on the wishlist button, highlighted in the list, and announced with a toast once per session.
- A target is compared in the currency it was set in; if you switch currency you will be asked to set a new one.

## Future Enhancements

- [ ] Add additional external integrations or filters for deals and bundles.
- [ ] Further refine responsive spacing and dark/light visual polish across all panels.