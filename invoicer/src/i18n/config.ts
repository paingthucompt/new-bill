export const locales = ["en", "mm"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
