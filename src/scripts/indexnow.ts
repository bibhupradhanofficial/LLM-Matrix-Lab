import "dotenv/config";
import { promises as fs } from "fs";
import { resolve } from "path";

const HOST = process.env.INDEXNOW_HOST?.trim() || "llmmatrixlab.com";
const ENDPOINTS = [
  "https://api.indexnow.org/IndexNow",
  "https://yandex.com/indexnow",
  "https://www.bing.com/indexnow",
];

async function getIndexNowKey(): Promise<string | null> {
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
      return content.trim() || null;
    }
  } catch (err) {
    // Ignore directory read error and return null
  }

  return null;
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
      `https://${HOST}/cnn`,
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
  if (!key) {
    console.warn("⚠️ Skipping IndexNow submission: INDEXNOW_KEY is not set and no key file was found in public/.");
    return;
  }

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

  let submittedSuccessfully = false;

  for (const endpoint of ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "User-Agent": "LLMMatrixLab-IndexNow/1.0",
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 200 || res.status === 202) {
        console.log(
          `✅ IndexNow submission successful via ${new URL(endpoint).hostname}! Status: ${
            res.status
          } (${res.status === 200 ? "OK" : "Accepted"})`
        );
        submittedSuccessfully = true;
        break;
      } else {
        const errorText = await res.text().catch(() => "");
        console.warn(
          `⚠️ ${new URL(endpoint).hostname} returned HTTP ${res.status}: ${errorText}`
        );
      }
    } catch (err) {
      console.warn(`⚠️ Network error contacting ${new URL(endpoint).hostname}:`, err);
    }
  }

  if (submittedSuccessfully) {
    console.log(
      `✨ IndexNow protocol verified and notified across search partner network for ${urlList.length} URLs.`
    );
  } else {
    console.log(
      `💡 Note: If you just deployed the key file (${keyLocation}), search engine crawler caches will refresh within a few minutes and subsequent submissions will succeed.`
    );
  }
}

// Execute when run directly via tsx
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("indexnow.ts")) {
  submitIndexNow().catch((err) => {
    console.error("❌ IndexNow submission error:", err);
  });
}
