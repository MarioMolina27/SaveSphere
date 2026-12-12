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

## Animations

Small, CSS-only animations (no animation library). Everything lives in three places:

| File | What it holds |
| --- | --- |
| `tailwind.config.js` | `keyframes` + `animation` definitions (`animate-*` classes) |
| `src/utils/motion.ts` | `stagger(index)` for lists and `prefersReducedMotion()` for JS-driven motion |
| `src/index.css` | Global `prefers-reduced-motion` rule (turns every animation off) |

### Available classes

| Class | Effect | Used for |
| --- | --- | --- |
| `animate-fade-up` | Fades in while rising 8px (0.45s) | Page sections, list rows, cards |
| `animate-fade-in` | Plain fade (0.35s) | Swapping whole views (wishlist panel) |
| `animate-slide-down` | Fades in from above (0.2s) | Mobile menu |
| `animate-scale-in` | Fades in from 96% (0.15s) | Search suggestions dropdown |
| `animate-grow-x` | Grows from the left (0.7s) | Progress / price bars (add `origin-left`) |
| `animate-pop` | Quick bounce (0.35s) | Star when a game is added to the wishlist |
| `animate-badge-pulse` | Pulses 3 times | "Target reached" badge |
| `animate-float` | Slow idle float (loops) | Empty-state illustration (decorative only) |

Buttons use `transition active:scale-95` for press feedback.

### Pattern to follow

1. **Reuse before inventing.** Pick a class from the table. Only add a new one if none fits.
2. **To add one:** add the keyframes and the `animation` entry in `tailwind.config.js`, use `animate-<name>`, and add a row to the table above.
3. **Animate on mount only.** Entry animations play when an element appears. To replay one (for example when the game changes) give the element a `key`, as `App.tsx` does with `key={query}`.
4. **Only `opacity` and `transform`.** Never animate `width`, `height`, `top`, `margin`... they cause layout jumps. For bars use `scaleX` with `origin-left`, not `width`.
5. **Keep it short:** 150-450 ms for entries, up to 700 ms for bars. Anything that loops must be purely decorative, never content, and never more than one at a time.
6. **Fill mode is `backwards`, not `both`/`forwards`.** With `both` the element keeps a permanent `transform` after finishing, which creates a stacking context and can break dropdowns and tooltips inside it. The classes in `tailwind.config.js` already do this right; do not override it.
7. **Lists:** add `animate-fade-up` plus `style={stagger(index)}`. `stagger(index, step, max)` caps the cascade (default 40 ms step, 12 items) so long lists do not feel slow. Wrapped sections use `stagger(i, 90)`.
8. **Per breakpoint:** use Tailwind variants, e.g. `animate-slide-down lg:animate-none` (the navbar menu is animated on mobile but must not animate on desktop).
9. **Reduced motion is handled globally** in `src/index.css`, so do not add per-component checks for CSS animations. For motion triggered from JS (such as `window.scrollTo`), use `prefersReducedMotion()`.
10. **Do not animate things that update often** (prices while typing, chart re-renders, values refreshed by react-query). They would flicker on every refresh.
11. **No exit animations** are used: removing an element is instant. Adding them means keeping the element mounted until the animation ends, so discuss it before doing it.

### How to check an animation

- Open DevTools > Rendering > "Emulate CSS prefers-reduced-motion: reduce" and confirm the UI still looks right and appears instantly.
- After it finishes, the element's computed `transform` should be `none`.
- Test at 390 px wide: no horizontal scroll, nothing jumping.

## Conventions for new UI

Every new piece of interface should:

1. **Use translations.** No hard-coded texts: add the key to both `en` and `es` in `src/i18n/translations.ts` and use `t("key")`. Format prices and dates with `formatMoney` / `formatDate` from `useI18n()`.
2. **Work on mobile first** (390 px). Let long text wrap (`break-words`, `min-w-0`), and use `text-base` on inputs so iOS does not zoom.
3. **Follow the animation pattern above.**
4. **Check the Tailwind version.** The project uses Tailwind 3.3.1: classes from newer versions (`size-*`, `min-w-5`, `shadow-2xs`, `shadow-xs`...) do not exist and are silently ignored. Use arbitrary values such as `min-w-[1.25rem]` instead.

## Future Enhancements

- [ ] Add additional external integrations or filters for deals and bundles.
- [ ] Further refine responsive spacing and dark/light visual polish across all panels.