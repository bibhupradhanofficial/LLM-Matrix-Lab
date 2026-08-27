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

  it("detects Portuguese from /pt/ prefixed URL paths", () => {
    const url = new URL("https://llmmatrixlab.com/pt/ai-tokenizer");
    expect(getLangFromUrl(url)).toBe("pt");
  });

  it("correctly translates keys with fallback for en, es, and pt", () => {
    const tEn = useTranslations("en");
    const tEs = useTranslations("es");
    const tPt = useTranslations("pt");

    expect(tEn("nav.aiTokenizer")).toBe("AI Tokenizer");
    expect(tEs("nav.aiTokenizer")).toBe("Tokenizador de IA");
    expect(tPt("nav.aiTokenizer")).toBe("Tokenizador de IA");
    expect(tEs("brand.tagline")).toBe("Banco de Trabajo de IA");
    expect(tPt("nav.home")).toBe("Início");
    expect(tPt("footer.privacy")).toBe("Privacidade");
  });

  it("computes localized paths accurately for en, es, and pt", () => {
    expect(getLocalizedPath("/ai-tokenizer", "en")).toBe("/ai-tokenizer");
    expect(getLocalizedPath("/ai-tokenizer", "es")).toBe("/es/ai-tokenizer");
    expect(getLocalizedPath("/ai-tokenizer", "pt")).toBe("/pt/ai-tokenizer");
    expect(getLocalizedPath("/", "en")).toBe("/");
    expect(getLocalizedPath("/", "es")).toBe("/es");
    expect(getLocalizedPath("/", "pt")).toBe("/pt");
    expect(getLocalizedPath("/es/ai-tokenizer", "en")).toBe("/ai-tokenizer");
    expect(getLocalizedPath("/es/ai-tokenizer", "pt")).toBe("/pt/ai-tokenizer");
    expect(getLocalizedPath("/pt/ai-tokenizer", "en")).toBe("/ai-tokenizer");
    expect(getLocalizedPath("/pt/ai-tokenizer", "es")).toBe("/es/ai-tokenizer");
  });

  it("generates correct hreflang alternate list for SEO including pt", () => {
    const urlEn = new URL("https://llmmatrixlab.com/about");
    const hreflangsEn = getHreflangList(urlEn);

    expect(hreflangsEn).toEqual([
      { lang: "en", href: "https://llmmatrixlab.com/about" },
      { lang: "es", href: "https://llmmatrixlab.com/es/about" },
      { lang: "pt", href: "https://llmmatrixlab.com/pt/about" },
      { lang: "x-default", href: "https://llmmatrixlab.com/about" },
    ]);

    const urlPt = new URL("https://llmmatrixlab.com/pt/neural-network");
    const hreflangsPt = getHreflangList(urlPt);

    expect(hreflangsPt).toEqual([
      { lang: "en", href: "https://llmmatrixlab.com/neural-network" },
      { lang: "es", href: "https://llmmatrixlab.com/es/neural-network" },
      { lang: "pt", href: "https://llmmatrixlab.com/pt/neural-network" },
      { lang: "x-default", href: "https://llmmatrixlab.com/neural-network" },
    ]);
  });
});
