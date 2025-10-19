import { getRequestConfig } from "next-intl/server";
import { defaultLocale, locales } from "./config";

export default getRequestConfig(async ({ locale }) => {
  const normalizedLocale = locales.includes(locale as any)
    ? locale
    : defaultLocale;

  const messages = (await import(`../messages/${normalizedLocale}.json`))
    .default;

  return {
    locale: normalizedLocale,
    messages,
  };
});
