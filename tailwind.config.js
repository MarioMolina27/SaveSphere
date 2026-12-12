/** @type {import('tailwindcss').Config} */
import colors from "tailwindcss/colors";
export default {
	content: [
		"./index.html",
		"./src/**/*.{js,ts,jsx,tsx}",

		// path tremor node_modules
		"./node_modules/@tremor/**/*.{js,ts,jsx,tsx}",
	],
	theme: {
		transparent: "transparent",
    	current: "currentColor",
		extend: {
			// Animaciones de la app. Guía de uso en readme.md > "Animations".
			// IMPORTANTE: las de entrada usan fill-mode "backwards" (no "both") para no
			// dejar un `transform` permanente en el elemento al terminar.
			keyframes: {
				"fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
				"fade-up": {
					from: { opacity: "0", transform: "translateY(8px)" },
					to: { opacity: "1", transform: "translateY(0)" },
				},
				"slide-down": {
					from: { opacity: "0", transform: "translateY(-6px)" },
					to: { opacity: "1", transform: "translateY(0)" },
				},
				"scale-in": {
					from: { opacity: "0", transform: "scale(0.96)" },
					to: { opacity: "1", transform: "scale(1)" },
				},
				pop: {
					"0%, 100%": { transform: "scale(1)" },
					"40%": { transform: "scale(1.35)" },
				},
				"grow-x": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
				float: {
					"0%, 100%": { transform: "translateY(0)" },
					"50%": { transform: "translateY(-6px)" },
				},
				"badge-pulse": {
					"0%, 100%": { transform: "scale(1)" },
					"50%": { transform: "scale(1.18)" },
				},
			},
			animation: {
				"fade-in": "fade-in 0.35s ease-out backwards",
				"fade-up": "fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) backwards",
				"slide-down": "slide-down 0.2s ease-out backwards",
				"scale-in": "scale-in 0.15s ease-out backwards",
				pop: "pop 0.35s ease-out",
				"grow-x": "grow-x 0.7s cubic-bezier(0.16, 1, 0.3, 1) backwards",
				float: "float 5s ease-in-out infinite",
				"badge-pulse": "badge-pulse 1.6s ease-in-out 3",
			},
			tremor: {
				
			}
		},
	},
	plugins: [],
};
