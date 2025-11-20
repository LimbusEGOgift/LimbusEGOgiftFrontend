import type { Config } from "tailwindcss";

const config: Config = {
	content: [
		"./src/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
	],
	theme: {
		extend: {
			colors: {
				limbus: {
					white: "#fdf9ff",
					purple: "#5c1f99",
					lavender: "#b084f5",
					plum: "#7a30c2",
				},
			},
			fontFamily: {
				sans: ["Inter", "ui-sans-serif", "system-ui"],
			},
		},
	},
	plugins: [],
};

export default config;
