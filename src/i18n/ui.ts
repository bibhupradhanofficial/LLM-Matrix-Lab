import { en } from "./en";
import { es } from "./es";

export const languages = {
  en: "English",
  es: "Español",
} as const;

export type SupportedLanguage = keyof typeof languages;

export const defaultLang: SupportedLanguage = "en";

export const ui = {
  en,
  es,
} as const;

export type TranslationKey = keyof typeof en;

export function getLangFromUrl(url: URL): SupportedLanguage {
  const [, lang] = url.pathname.split("/");
  if (lang in languages) {
    return lang as SupportedLanguage;
  }
  return defaultLang;
}

export function useTranslations(lang: SupportedLanguage = defaultLang) {
  return function t(key: TranslationKey): string {
    return ui[lang]?.[key] || ui[defaultLang][key] || key;
  };
}

export function getLocalizedPath(pathname: string, targetLang: SupportedLanguage): string {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const segments = cleanPath.split("/").filter(Boolean);

  // Remove existing language prefix if present
  if (segments[0] === "es") {
    segments.shift();
  }

  const basePath = `/${segments.join("/")}`;

  if (targetLang === defaultLang) {
    return basePath;
  }

  return basePath === "/" ? `/${targetLang}` : `/${targetLang}${basePath}`;
}

export function getHreflangList(currentUrl: URL) {
  const siteUrl = "https://llmmatrixlab.com";
  const enPath = getLocalizedPath(currentUrl.pathname, "en");
  const esPath = getLocalizedPath(currentUrl.pathname, "es");

  return [
    { lang: "en", href: `${siteUrl}${enPath}` },
    { lang: "es", href: `${siteUrl}${esPath}` },
    { lang: "x-default", href: `${siteUrl}${enPath}` },
  ];
}
