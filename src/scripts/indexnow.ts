import "dotenv/config";
import { promises as fs } from "fs";
import { resolve } from "path";

const HOST = "llmmatrixlab.com";
const DEFAULT_KEY = "9f2b8a7c4e1d035682fa19e4bc67d8a0";
const INDEXNOW_API_ENDPOINT = "https://api.indexnow.org/IndexNow";

async function getIndexNowKey(): Promise<string> {
  if (process.env.INDEXNOW_KEY && process.env.INDEXNOW_KEY.trim()) {
    return process.env.INDEXNOW_KEY.trim();
  }

  // Fallback to checking public directory for hex key files
  const publicDir = resolve("public");
  try {
    const files = await fs.readdir(publicDir);
    const keyFile = files.find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));
    if (keyFile) {
      const content = await fs.readFile(resolve(publicDir, keyFile), "utf-8");
      return content.trim();
    }
  } catch (err) {
    // Ignore directory read error and fallback
  }

  return DEFAULT_KEY;
}

async function extractUrlsFromSitemap(): Promise<string[]> {
  const sitemapPath = resolve("public/sitemap.xml");
  try {
    const content = await fs.readFile(sitemapPath, "utf-8");
    const matches = content.match(/<loc>(.*?)<\/loc>/g);
    if (!matches || matches.length === 0) {
      throw new Error("No <loc> URLs found in sitemap.xml");
    }
    return matches.map((m) => m.replace(/<\/?loc>/g, "").trim());
  } catch (err) {
    console.warn("Could not read public/sitemap.xml, using default routes list.", err);
    return [
      `https://${HOST}/`,
      `https://${HOST}/ai-tokenizer`,
      `https://${HOST}/text-tokenizer`,
      `https://${HOST}/text-tokenizer-comparison`,
      `https://${HOST}/image-tokenizer`,
      `https://${HOST}/audio-tokenizer`,
      `https://${HOST}/token-efficiency`,
      `https://${HOST}/neural-network`,
      `https://${HOST}/llm-visualization`,
      `https://${HOST}/about`,
      `https://${HOST}/contact`,
      `https://${HOST}/faqs`,
      `https://${HOST}/privacy`,
      `https://${HOST}/terms`,
    ];
  }
}

export async function submitIndexNow() {
  console.log("🚀 Starting IndexNow protocol submission...");

  const key = await getIndexNowKey();
  const urlList = await extractUrlsFromSitemap();
  const keyLocation = `https://${HOST}/${key}.txt`;

  console.log(`📡 Host: ${HOST}`);
  console.log(`🔑 Key: ${key.slice(0, 8)}... (${key.length} chars)`);
  console.log(`📄 Key Location: ${keyLocation}`);
  console.log(`🔗 Total URLs to submit: ${urlList.length}`);

  const payload = {
    host: HOST,
    key,
    keyLocation,
    urlList,
  };

  try {
    const response = await fetch(INDEXNOW_API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "User-Agent": "LLMMatrixLab-IndexNow/1.0",
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 200 || response.status === 202) {
      console.log(
        `✅ IndexNow submission successful! Status: ${response.status} (${
          response.status === 200 ? "OK" : "Accepted"
        })`
      );
      console.log(`✨ Search engines (Bing, Yandex, etc.) notified for ${urlList.length} URLs.`);
    } else {
      const errorText = await response.text().catch(() => "");
      console.warn(
        `⚠️ IndexNow returned non-success HTTP status ${response.status} (${response.statusText}): ${errorText}`
      );
    }
  } catch (err) {
    console.warn("⚠️ IndexNow network request could not be completed (offline or unreachable):", err);
  }
}

// Execute when run directly via tsx
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("indexnow.ts")) {
  submitIndexNow().catch((err) => {
    console.error("❌ IndexNow submission error:", err);
  });
}
