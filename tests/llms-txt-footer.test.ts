import { describe, test, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

describe("Footer llms.txt link and Markdown overview (spec 0068)", () => {
  const footerComponentPath = path.join(
    ROOT,
    "src/components/ui/halftone-wordmark-footer.tsx",
  );
  const footerAstroPath = path.join(ROOT, "src/components/Footer.astro");
  const llmsTxtPath = path.join(ROOT, "public/llms.txt");

  test("AC-1 & AC-2 & AC-4: HalftoneWordmarkFooter places llms.txt anchor on the left of .hwf-rule with 45-degree arrow", () => {
    const src = fs.readFileSync(footerComponentPath, "utf-8");

    expect(src).toContain("llmsTxt?: boolean");
    expect(src).toContain("llmsTxt = true");
    expect(src).toContain("justify-content: space-between");
    expect(src).toContain(".hwf-llms");
    expect(src).toContain('href="/llms.txt"');
    expect(src).toContain('target="_blank"');
    expect(src).toContain('rel="noopener noreferrer"');
    expect(src).toContain("<span>llms.txt</span>");
    // 45-degree right arrow SVG path
    expect(src).toContain('d="M3.5 8.5L8.5 3.5"');
    expect(src).toContain('d="M4 3.5H8.5V8"');

    const footerAstro = fs.readFileSync(footerAstroPath, "utf-8");
    expect(footerAstro).toContain("llmsTxt={true}");
  });

  test("AC-3 & AC-5: Accessible new-tab label and canvas shock-ring exclusion on a/button targets", () => {
    const src = fs.readFileSync(footerComponentPath, "utf-8");

    expect(src).toContain(
      'aria-label="Open llms.txt Markdown overview in a new tab"',
    );
    expect(src).toContain('.closest("a,button")');
  });

  test("AC-6: public/llms.txt includes /articles, all 5 article slugs, core pages, and zero 404 localized CNN routes", () => {
    const md = fs.readFileSync(llmsTxtPath, "utf-8");

    expect(md).toContain("# LLM Matrix Lab");
    expect(md).toContain("https://llmmatrixlab.com/articles");
    expect(md).toContain("https://llmmatrixlab.com/about");
    expect(md).toContain("https://llmmatrixlab.com/contact");
    expect(md).toContain("https://llmmatrixlab.com/privacy");
    expect(md).toContain("https://llmmatrixlab.com/terms");

    // All article files on disk must be referenced
    const articlesDir = path.join(ROOT, "src/content/articles");
    const slugs = fs
      .readdirSync(articlesDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.replace(/\.md$/, ""));

    expect(slugs.length).toBeGreaterThanOrEqual(5);
    for (const slug of slugs) {
      expect(md).toContain(`https://llmmatrixlab.com/articles/${slug}`);
    }

    // Non-existent localized /cnn routes must not appear
    expect(md).not.toContain("/es/cnn");
    expect(md).not.toContain("/pt/cnn");
    expect(md).not.toContain("/ja/cnn");

    // Verify every https://llmmatrixlab.com/... link in llms.txt resolves to a real source file or static asset
    const urls = [...md.matchAll(/https:\/\/llmmatrixlab\.com([^\s)]*)/g)].map(
      (m) => m[1] || "/",
    );
    for (const route of urls) {
      const clean = route.replace(/\/$/, "") || "/";
      if (clean === "/llms-full.txt") {
        expect(fs.existsSync(path.join(ROOT, "public/llms-full.txt"))).toBe(true);
        continue;
      }
      if (clean.startsWith("/articles/")) {
        const slug = clean.replace("/articles/", "");
        expect(
          fs.existsSync(path.join(ROOT, "src/content/articles", `${slug}.md`)),
        ).toBe(true);
        continue;
      }
      const astroFile =
        clean === "/"
          ? path.join(ROOT, "src/pages/index.astro")
          : path.join(ROOT, "src/pages", `${clean.slice(1)}.astro`);
      const astroIndex =
        clean === "/"
          ? path.join(ROOT, "src/pages/index.astro")
          : path.join(ROOT, "src/pages", clean.slice(1), "index.astro");
      expect(
        fs.existsSync(astroFile) || fs.existsSync(astroIndex),
        `Expected route ${clean} in public/llms.txt to exist in src/pages/`,
      ).toBe(true);
    }
  });
});
