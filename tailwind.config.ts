import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                accent: {
                    50: "#edfcf2",
                    100: "#d3f9e0",
                    200: "#aaf1c6",
                    300: "#73e4a5",
                    400: "#3ace7e",
                    500: "#16b364",
                    600: "#0a9150",
                    700: "#087442",
                    800: "#095c37",
                    900: "#084c2f",
                    950: "#032b1a",
                },
                surface: {
                    50: "#f7f7f8",
                    100: "#eeeef0",
                    200: "#d9d9de",
                    300: "#b8b8c0",
                    400: "#91919e",
                    500: "#737383",
                    600: "#5d5d6b",
                    700: "#4c4c57",
                    800: "#41414a",
                    900: "#1a1a20",
                    950: "#111116",
                },
            },
            fontFamily: {
                sans: ["DM Sans", "system-ui", "sans-serif"],
                mono: ["JetBrains Mono", "monospace"],
            },
        },
    },
    plugins: [],
};

export default config;
