import { describe, it, expect } from "vitest";
import {
  getLangFromUrl,
  useTranslations,
  getLocalizedPath,
  getHreflangList,
} from "../src/i18n/ui";

describe("i18n utilities", () => {
  it("detects English as default language from standard URL paths", () => {
    const url = new URL("https://llmmatrixlab.com/ai-tokenizer");
    expect(getLangFromUrl(url)).toBe("en");
  });

  it("detects Spanish from /es/ prefixed URL paths", () => {
    const url = new URL("https://llmmatrixlab.com/es/ai-tokenizer");
    expect(getLangFromUrl(url)).toBe("es");
  });

  it("correctly translates keys with fallback", () => {
    const tEn = useTranslations("en");
    const tEs = useTranslations("es");

    expect(tEn("nav.aiTokenizer")).toBe("AI Tokenizer");
    expect(tEs("nav.aiTokenizer")).toBe("Tokenizador de IA");
    expect(tEs("brand.tagline")).toBe("Banco de Trabajo de IA");
  });

  it("computes localized paths accurately for en and es", () => {
    expect(getLocalizedPath("/ai-tokenizer", "en")).toBe("/ai-tokenizer");
    expect(getLocalizedPath("/ai-tokenizer", "es")).toBe("/es/ai-tokenizer");
    expect(getLocalizedPath("/", "en")).toBe("/");
    expect(getLocalizedPath("/", "es")).toBe("/es");
    expect(getLocalizedPath("/es/ai-tokenizer", "en")).toBe("/ai-tokenizer");
    expect(getLocalizedPath("/es/ai-tokenizer", "es")).toBe("/es/ai-tokenizer");
  });

  it("generates correct hreflang alternate list for SEO", () => {
    const urlEn = new URL("https://llmmatrixlab.com/about");
    const hreflangsEn = getHreflangList(urlEn);

    expect(hreflangsEn).toEqual([
      { lang: "en", href: "https://llmmatrixlab.com/about" },
      { lang: "es", href: "https://llmmatrixlab.com/es/about" },
      { lang: "x-default", href: "https://llmmatrixlab.com/about" },
    ]);

    const urlEs = new URL("https://llmmatrixlab.com/es/neural-network");
    const hreflangsEs = getHreflangList(urlEs);

    expect(hreflangsEs).toEqual([
      { lang: "en", href: "https://llmmatrixlab.com/neural-network" },
      { lang: "es", href: "https://llmmatrixlab.com/es/neural-network" },
      { lang: "x-default", href: "https://llmmatrixlab.com/neural-network" },
    ]);
  });
});
